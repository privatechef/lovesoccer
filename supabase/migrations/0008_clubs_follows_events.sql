-- 0008_clubs_follows_events.sql — C6 stretch: MASTER Part III shapes that later
-- milestones build on. Schema only; no UI yet.

create table clubs (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, founded int, city text, crest_url text
);
alter table teams add column club_id uuid references clubs; -- null = standalone team

create table follows (
  user_id uuid not null references profiles,
  team_id uuid not null references teams on delete cascade,
  primary key (user_id, team_id)
);

alter table clubs enable row level security;
drop policy if exists pub_read on clubs;
create policy pub_read on clubs for select using (true);
drop policy if exists club_write on clubs;
create policy club_write on clubs for all
  using (has_grant('association_manager','association',association_id))
  with check (has_grant('association_manager','association',association_id));

alter table follows enable row level security;
drop policy if exists follows_self on follows;
create policy follows_self on follows for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- widen the event log to the full MASTER type set
alter table match_events drop constraint if exists match_events_type_check;
alter table match_events add constraint match_events_type_check
  check (type in ('goal','own_goal','yellow','red','assist'));
