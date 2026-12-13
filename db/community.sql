-- Optional community: no private health records are exposed by these RPCs.
-- Apply after setup.sql. All existing records and opt-out defaults are preserved.
begin;
create table fitmind_private.community_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 member_id uuid not null unique default gen_random_uuid(),
 display_name text not null check(length(btrim(display_name)) between 1 and 40),
 joined_at timestamptz not null default now()
);
create table fitmind_private.community_kudos (
 actor uuid not null references fitmind_private.community_profiles(member_id) on delete cascade,
 target uuid not null references fitmind_private.community_profiles(member_id) on delete cascade,
 week date not null default date_trunc('week',current_date)::date,
 primary key(actor,target,week),check(actor<>target)
);
create table fitmind_private.community_challenges (
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references fitmind_private.community_profiles(member_id) on delete cascade,
 recipient uuid not null references fitmind_private.community_profiles(member_id) on delete cascade,
 week date not null default date_trunc('week',current_date)::date,
 status text not null default 'pending' check(status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(),
 unique(sender,recipient,week),check(sender<>recipient)
);
create index community_challenge_recipient on fitmind_private.community_challenges(recipient);
create index community_kudos_target on fitmind_private.community_kudos(target);
alter table fitmind_private.community_profiles enable row level security;
alter table fitmind_private.community_kudos enable row level security;
alter table fitmind_private.community_challenges enable row level security;
create policy community_profiles_deny on fitmind_private.community_profiles for all to public using(false) with check(false);
create policy community_kudos_deny on fitmind_private.community_kudos for all to public using(false) with check(false);
create policy community_challenges_deny on fitmind_private.community_challenges for all to public using(false) with check(false);
revoke all on fitmind_private.community_profiles,fitmind_private.community_kudos,fitmind_private.community_challenges from public,anon,authenticated;

-- Privilege is required to expose only opt-in aggregates of otherwise owner-only workspaces.
-- This helper lives outside the API schema, authenticates internally and accepts no owner ID.
create function fitmind_private.community(operation text, alias text, target_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor_id uuid; member uuid; target_member uuid; board jsonb; challenges jsonb;
 week_start text:=to_char(date_trunc('week',current_date),'YYYY-MM-DD');
 today text:=to_char(current_date,'YYYY-MM-DD');
begin
 actor_id:=auth.uid();
 if actor_id is null then raise exception 'Sign in to use the community'; end if;
 select member_id into member from fitmind_private.community_profiles where user_id=actor_id;
 if operation='join' then
  if alias is null or length(btrim(alias)) not between 1 and 40 then raise exception 'Choose an alias of 1 to 40 characters'; end if;
  insert into fitmind_private.community_profiles(user_id,display_name) values(actor_id,btrim(alias))
   on conflict(user_id) do update set display_name=excluded.display_name returning member_id into member;
 elsif operation='leave' then
  delete from fitmind_private.community_profiles where user_id=actor_id;member:=null;
 elsif operation in ('kudos','challenge') then
  if member is null then raise exception 'Join the community first'; end if;
  select member_id into target_member from fitmind_private.community_profiles where member_id=target_id and member_id<>member;
  if target_member is null then raise exception 'This member is unavailable'; end if;
  if operation='kudos' then
   insert into fitmind_private.community_kudos(actor,target) values(member,target_member) on conflict do nothing;
  else
   if (select count(*) from fitmind_private.community_challenges where sender=member and created_at>now()-interval '1 hour')>=10 then raise exception 'Challenge limit reached; try later'; end if;
   insert into fitmind_private.community_challenges(sender,recipient) values(member,target_member) on conflict do nothing;
  end if;
 elsif operation in ('accept','decline') then
  update fitmind_private.community_challenges set status=case when operation='accept' then 'accepted' else 'declined' end
   where id=target_id and recipient=member and status='pending';
  if not found then raise exception 'Only the invited member can answer a pending challenge'; end if;
 elsif operation<>'read' then raise exception 'Unknown community action';
 end if;
 select coalesce(jsonb_agg(b order by (b->>'points')::bigint desc,b->>'name'),'[]'::jsonb) into board from (
 select jsonb_build_object(
  'id',p.member_id,'name',p.display_name,'self',p.user_id=actor_id,
  'workouts',a.sessions,'logging',f.days,'checkins',c.days,
  'points',a.sessions*100+a.days*20+f.days*10+c.days*5,
  'kudos',(select count(*) from fitmind_private.community_kudos k where k.target=p.member_id and k.week=date_trunc('week',current_date)::date),
  'liked',exists(select 1 from fitmind_private.community_kudos k where k.target=p.member_id and k.actor=member and k.week=date_trunc('week',current_date)::date)
 ) b
 from fitmind_private.community_profiles p
 left join public.fitmind_workspaces w on w.user_id=p.user_id
 cross join lateral (select count(*) sessions,count(distinct e->>'log_date') days from jsonb_array_elements(case when jsonb_typeof(w.data->'workouts')='array' then w.data->'workouts' else '[]' end) e where e->>'finished_at' is not null and e->>'log_date' between week_start and today) a
 cross join lateral (select count(distinct e->>'log_date') days from jsonb_array_elements(case when jsonb_typeof(w.data->'food')='array' then w.data->'food' else '[]' end) e where e->>'log_date' between week_start and today) f
 cross join lateral (select count(distinct e->>'log_date') days from jsonb_array_elements(case when jsonb_typeof(w.data->'checkins')='array' then w.data->'checkins' else '[]' end) e where e->>'log_date' between week_start and today) c
 order by (a.sessions*100+a.days*20+f.days*10+c.days*5) desc,p.member_id limit 200
 ) result;
 select coalesce(jsonb_agg(jsonb_build_object('id',ch.id,'sender',s.display_name,'recipient',r.display_name,'incoming',ch.recipient=member,'status',ch.status,'week',ch.week) order by ch.created_at desc),'[]'::jsonb)
 into challenges from fitmind_private.community_challenges ch
 join fitmind_private.community_profiles s on s.member_id=ch.sender
 join fitmind_private.community_profiles r on r.member_id=ch.recipient
 where (ch.sender=member or ch.recipient=member) and ch.week>=date_trunc('week',current_date)::date-interval '28 days';
 return jsonb_build_object('joined',member is not null,'week',week_start,'members',board,'challenges',challenges);
end;
$$;
revoke all on function fitmind_private.community(text,text,uuid) from public,anon,authenticated;
grant execute on function fitmind_private.community(text,text,uuid) to authenticated;
create function public.fitmind_community(operation text default 'read',alias text default null,target_id uuid default null)
returns jsonb language sql security invoker set search_path='' as $$select fitmind_private.community(operation,alias,target_id)$$;
revoke all on function public.fitmind_community(text,text,uuid) from public,anon,authenticated;
grant execute on function public.fitmind_community(text,text,uuid) to authenticated;
commit;
