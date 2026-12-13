-- Existing FitMind deployment only. Preserve records and tighten access.
-- Apply after inspecting these six legacy tables and their existing policies.
begin;
do $$
declare item record; policy record; owner_column text;
begin
  for item in select unnest(array['user_profiles','body_stats','food_entries','scheduled_protocols','exercise_library','workout_logs']) as name loop
    if to_regclass(format('public.%I',item.name)) is null then continue; end if;
    owner_column := case when item.name='user_profiles' then 'id' else 'user_id' end;
    execute format('alter table public.%I enable row level security',item.name);
    for policy in select policyname from pg_policies where schemaname='public' and tablename=item.name loop
      execute format('drop policy %I on public.%I',policy.policyname,item.name);
    end loop;
    execute format('create policy fitmind_owner_access on public.%I for all to authenticated using ((select auth.uid()) = %I) with check ((select auth.uid()) = %I)',item.name,owner_column,owner_column);
    execute format('revoke all on public.%I from anon',item.name);
    if item.name='user_profiles' then
      execute 'grant select,insert,update on public.user_profiles to authenticated';
    else
      execute format('grant select,insert,update,delete on public.%I to authenticated',item.name);
      execute format('create index if not exists %I on public.%I(user_id,id)', 'fitmind_'||item.name||'_owner_idx',item.name);
    end if;
  end loop;
end;
$$;

-- Keep the signup trigger; avoid name collisions and fabricated baselines.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.user_profiles(id,username,current_phase,body_weight,body_fat,active_streak)
  values(new.id,left(coalesce(nullif(split_part(new.email,'@',1),''),'athlete'),60)||'_'||new.id::text,'maintenance',null,null,0);
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
-- This event trigger is supplied by the existing deployment, not needed as RPC.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public,anon,authenticated;
  end if;
end;
$$;
commit;
