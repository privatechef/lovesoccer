-- 0011_team_mgmt.sql — milestone 8 (no payments): team chat, free agents,
-- captain appointments. Participation is membership-gated (MASTER II.5).

create or replace function public.team_association(_team uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select l.association_id from teams t join leagues l on l.id = t.league_id where t.id = _team;
$$;

create table messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid references profiles,
  body text not null check (length(body) between 1 and 1000),
  created_at timestamptz default now()
);
alter table messages enable row level security;
-- read: members of the team's association; write: members posting as themselves
drop policy if exists msg_member_read on messages;
create policy msg_member_read on messages for select
  using (is_member_of(team_association(team_id)));
drop policy if exists msg_member_write on messages;
create policy msg_member_write on messages for insert
  with check (user_id = auth.uid() and is_member_of(team_association(team_id)));
drop policy if exists msg_self_delete on messages;
create policy msg_self_delete on messages for delete
  using (user_id = auth.uid());

create table free_agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  league_id uuid references leagues,
  association_id uuid not null references associations,
  note text,
  active boolean not null default true,
  created_at timestamptz default now(),
  unique (user_id, association_id)
);
alter table free_agents enable row level security;
-- self-managed; browsable by members of that association (managers recruit)
drop policy if exists fa_self on free_agents;
create policy fa_self on free_agents for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and is_member_of(association_id));
drop policy if exists fa_member_read on free_agents;
create policy fa_member_read on free_agents for select
  using (is_member_of(association_id));

-- captains are appointed by the team's manager — privilege-granting → RPC
create or replace function public.appoint_captain(_team uuid, _user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (has_grant('team_manager','team', _team)
          or can_manage_league((select league_id from teams where id = _team))) then
    raise exception 'not authorized';
  end if;
  if not exists (select 1 from association_members
      where user_id = _user and association_id = team_association(_team) and status = 'active') then
    raise exception 'captain must be an association member';
  end if;
  insert into role_grants (user_id, role, scope_type, scope_id, granted_by)
    values (_user, 'captain', 'team', _team, auth.uid())
    on conflict do nothing;
end $$;

create or replace function public.remove_captain(_team uuid, _user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (has_grant('team_manager','team', _team)
          or can_manage_league((select league_id from teams where id = _team))) then
    raise exception 'not authorized';
  end if;
  delete from role_grants
    where user_id = _user and role = 'captain' and scope_type = 'team' and scope_id = _team;
end $$;
