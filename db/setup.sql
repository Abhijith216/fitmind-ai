-- FitMind v2: additive setup. Review and back up an existing project first.
-- Legacy profiles, food entries, measurements and schedules are not modified.
begin;
create table if not exists public.fitmind_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and data ? 'version' and data->>'version' = '2' and octet_length(data::text) <= 2000000),
  revision bigint not null default 1 check (revision >= 1),
  updated_at timestamptz not null default now()
);
alter table public.fitmind_workspaces enable row level security;
revoke all on public.fitmind_workspaces from anon, authenticated;
grant select, insert, update on public.fitmind_workspaces to authenticated;
create policy fitmind_workspace_select on public.fitmind_workspaces for select to authenticated using ((select auth.uid()) = user_id);
create policy fitmind_workspace_insert on public.fitmind_workspaces for insert to authenticated with check ((select auth.uid()) = user_id);
create policy fitmind_workspace_update on public.fitmind_workspaces for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- Defense in depth also limits write size for direct Data API calls.
create or replace function public.fitmind_workspace_timestamp() returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
revoke all on function public.fitmind_workspace_timestamp() from public;
create trigger fitmind_workspace_updated before update on public.fitmind_workspaces for each row execute function public.fitmind_workspace_timestamp();

-- Atomic hourly quota shared by all app instances. No service-role key needed.
create schema if not exists fitmind_private;
revoke all on schema fitmind_private from public;
grant usage on schema fitmind_private to authenticated;
create table if not exists fitmind_private.ai_quotas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  hour timestamptz not null,
  requests integer not null check(requests between 1 and 20)
);
alter table fitmind_private.ai_quotas enable row level security;
create policy fitmind_quota_deny_direct on fitmind_private.ai_quotas for all to public using(false) with check(false);
revoke all on fitmind_private.ai_quotas from anon, authenticated;
-- This privileged helper is outside the exposed schema. It accepts no user ID.
create or replace function fitmind_private.consume_ai_quota() returns boolean language plpgsql security definer set search_path = '' as $$
declare caller uuid := auth.uid(); used integer;
begin
  if caller is null then return false; end if;
  insert into fitmind_private.ai_quotas as q(user_id,hour,requests)
  values(caller,date_trunc('hour',now()),1)
  on conflict(user_id) do update set
    hour=excluded.hour,
    requests=case when q.hour=excluded.hour then q.requests+1 else 1 end
  where q.hour<>excluded.hour or q.requests<20
  returning requests into used;
  return used is not null;
end;
$$;
revoke all on function fitmind_private.consume_ai_quota() from public;
grant execute on function fitmind_private.consume_ai_quota() to authenticated;
create or replace function public.consume_fitmind_ai_request() returns boolean language sql security invoker set search_path = '' as $$
  select fitmind_private.consume_ai_quota();
$$;
revoke all on function public.consume_fitmind_ai_request() from public;
grant execute on function public.consume_fitmind_ai_request() to authenticated;
commit;
