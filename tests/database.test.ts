import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { emptyWorkspace } from '../lib/domain';
test('legacy hardening removes public access and preserves collision-safe signup triggers', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key,email text);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated,anon;
      grant execute on function auth.uid() to authenticated,anon;
      create table public.user_profiles(id uuid primary key,username text unique,current_phase text,body_weight numeric,body_fat numeric,active_streak integer);
      create table public.body_stats(id uuid primary key,user_id uuid references public.user_profiles(id));
      alter table public.body_stats enable row level security;
      grant all on public.body_stats to anon,authenticated;
      create policy allow_everyone on public.body_stats for all using(true);
    `);
    await db.exec(await readFile(new URL('../db/harden-legacy.sql', import.meta.url), 'utf8'));
    await db.exec(`
      create trigger new_auth_user after insert on auth.users for each row execute function public.handle_new_user();
      insert into auth.users values ('11111111-1111-4111-8111-111111111111','qa@example.invalid'),('22222222-2222-4222-8222-222222222222','qa@other.invalid');
      insert into public.body_stats values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222');
    `);
    assert.equal(
      (await db.query('select distinct username from public.user_profiles')).rows.length,
      2,
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false)",
    );
    assert.equal((await db.query('select * from public.body_stats')).rows.length, 1);
    assert.equal((await db.query('select * from public.user_profiles')).rows.length, 1);
    await assert.rejects(
      db.query("update public.body_stats set user_id='22222222-2222-4222-8222-222222222222'"),
      /row-level security/,
    );
    await db.exec('reset role;set role anon');
    await assert.rejects(db.query('select * from public.body_stats'), /permission denied/);
    await assert.rejects(db.query('select public.handle_new_user()'), /permission denied/);
  } finally {
    await db.close();
  }
});
test('PostgreSQL RLS enforces two-user ownership and quota is atomic and protected', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated,anon;
      grant execute on function auth.uid() to authenticated,anon;
      insert into auth.users values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
    `);
    await db.exec(await readFile(new URL('../db/setup.sql', import.meta.url), 'utf8'));
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false)",
    );
    await db.query('insert into public.fitmind_workspaces(user_id,data) values ($1,$2)', [
      '11111111-1111-4111-8111-111111111111',
      JSON.stringify(emptyWorkspace('User A')),
    ]);
    assert.equal(
      (
        await db.query(
          'update public.fitmind_workspaces set revision=2 where revision=1 returning revision',
        )
      ).rows.length,
      1,
    );
    assert.equal(
      (
        await db.query(
          'update public.fitmind_workspaces set revision=2 where revision=1 returning revision',
        )
      ).rows.length,
      0,
    );
    await assert.rejects(
      db.query('insert into public.fitmind_workspaces(user_id,data) values ($1,$2)', [
        '22222222-2222-4222-8222-222222222222',
        '{}',
      ]),
    );
    await db.exec(
      "select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false)",
    );
    assert.equal((await db.query('select * from public.fitmind_workspaces')).rows.length, 0);
    await assert.rejects(
      db.query('insert into public.fitmind_workspaces(user_id,data) values ($1,$2)', [
        '11111111-1111-4111-8111-111111111111',
        JSON.stringify(emptyWorkspace('User B')),
      ]),
      /row-level security/,
    );
    assert.equal(
      (
        await db.query(
          "update public.fitmind_workspaces set revision=2 where user_id='11111111-1111-4111-8111-111111111111' returning user_id",
        )
      ).rows.length,
      0,
    );
    await db.query('insert into public.fitmind_workspaces(user_id,data) values ($1,$2)', [
      '22222222-2222-4222-8222-222222222222',
      JSON.stringify(emptyWorkspace('User B')),
    ]);
    for (let i = 0; i < 20; i++)
      assert.equal(
        (
          await db.query<{ allowed: boolean }>(
            'select public.consume_fitmind_ai_request() as allowed',
          )
        ).rows[0].allowed,
        true,
      );
    assert.equal(
      (
        await db.query<{ allowed: boolean }>(
          'select public.consume_fitmind_ai_request() as allowed',
        )
      ).rows[0].allowed,
      false,
    );
    await assert.rejects(db.query('delete from fitmind_private.ai_quotas'), /permission denied/);
    await db.exec(
      "select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false)",
    );
    assert.equal(
      (
        await db.query<{ allowed: boolean }>(
          'select public.consume_fitmind_ai_request() as allowed',
        )
      ).rows[0].allowed,
      true,
    );
    assert.equal((await db.query('select * from public.fitmind_workspaces')).rows.length, 1);
    await db.exec('reset role;set role anon');
    await assert.rejects(db.query('select * from public.fitmind_workspaces'), /permission denied/);
    await assert.rejects(
      db.query('select public.consume_fitmind_ai_request()'),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
