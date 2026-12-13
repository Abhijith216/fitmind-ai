import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { emptyWorkspace } from '../lib/domain';
test('community exposes opt-in aggregates only and enforces invitation, reaction and privacy boundaries', async () => {
  const db = new PGlite();
  const a = '11111111-1111-4111-8111-111111111111',
    b = '22222222-2222-4222-8222-222222222222';
  try {
    await db.exec(
      `create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;insert into auth.users values ('${a}'),('${b}');`,
    );
    await db.exec(await readFile(new URL('../db/setup.sql', import.meta.url), 'utf8'));
    await db.exec(await readFile(new URL('../db/community.sql', import.meta.url), 'utf8'));
    // Score fixtures against the database's calendar, including around local midnight.
    const { rows } = await db.query<{ today: string }>(
      "select to_char(current_date, 'YYYY-MM-DD') today",
    );
    const privateData = emptyWorkspace('Private legal name');
    privateData.food = [
      {
        id: 'secret',
        log_date: rows[0].today,
        food_name: 'Private food detail',
        meal_type: 'Lunch',
        cals: 300,
        protein: 20,
        carbs: 40,
        fats: 8,
      },
    ];
    await db.query('insert into public.fitmind_workspaces(user_id,data) values($1,$2)', [
      a,
      JSON.stringify(privateData),
    ]);
    async function as(id: string) {
      await db.exec(
        `reset role;set role authenticated;select set_config('request.jwt.claim.sub','${id}',false);`,
      );
    }
    async function rpc(op: string, alias: string | null = null, target: string | null = null) {
      return (
        await db.query<{
          state: {
            joined: boolean;
            members: { id: string; name: string; points: number; kudos: number }[];
            challenges: { id: string; status: string }[];
          };
        }>('select public.fitmind_community($1,$2,$3) state', [op, alias, target])
      ).rows[0].state;
    }
    await as(a);
    assert.equal((await rpc('read')).members.length, 0);
    const stateA = await rpc('join', 'Public A');
    const aid = stateA.members[0].id;
    assert.equal(stateA.members[0].points, 10);
    assert.ok(!JSON.stringify(stateA).includes('Private'));
    await assert.rejects(
      db.query('select * from fitmind_private.community_profiles'),
      /permission denied/,
    );
    await as(b);
    let state = await rpc('read');
    assert.equal(state.joined, false);
    assert.equal(state.members.length, 1);
    await assert.rejects(rpc('challenge', null, aid), /Join the community/);
    state = await rpc('join', 'Public B');
    const bid = state.members.find((m) => m.name === 'Public B')!.id;
    await rpc('kudos', null, aid);
    await rpc('kudos', null, aid);
    assert.equal((await rpc('read')).members.find((m) => m.id === aid)!.kudos, 1);
    await as(a);
    state = await rpc('challenge', null, bid);
    assert.equal(state.challenges.length, 1);
    const challenge = state.challenges[0].id;
    await assert.rejects(rpc('accept', null, challenge), /Only the invited/);
    await as(b);
    assert.equal((await rpc('accept', null, challenge)).challenges[0].status, 'accepted');
    await assert.rejects(rpc('decline', null, challenge), /pending challenge/);
    await rpc('leave');
    assert.equal((await rpc('read')).members.length, 1);
    await db.exec('reset role;set role anon');
    await assert.rejects(rpc('read'), /permission denied/);
  } finally {
    await db.close();
  }
});
