-- 0001_schema.sql — Session 1 schema slice (SESSION1_BRIEF.md §4 + MIGRATION.md §3)
create extension if not exists pgcrypto;

-- ── profiles + signup trigger (MIGRATION.md §3) ──────────────
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '', phone text,
  position text, foot text, dob date, country text, avatar_url text,
  created_at timestamptz not null default now()
);

create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- profiles hold PII (phone, dob): RLS self-only. Not in the brief's §4 snippet,
-- but required by guardrail §10.4 (permissions live in RLS, defaults grant anon access).
alter table profiles enable row level security;
drop policy if exists profiles_self_read on profiles;
create policy profiles_self_read on profiles for select using (id = auth.uid());
drop policy if exists profiles_self_update on profiles;
create policy profiles_self_update on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- ── structure ───────────────────────────────────────────────
create table associations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null,
  branding jsonb not null default '{}', created_at timestamptz default now()
);
create table association_members (
  association_id uuid not null references associations on delete cascade,
  user_id uuid not null references profiles,
  status text not null default 'active', primary key (association_id, user_id)
);
create table seasons (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, is_current boolean not null default false
);
create table leagues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  season_id uuid references seasons,
  name text not null, slug text not null, age_min int
);
create table venues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, address text, note text, lat double precision, lng double precision
);
create table teams (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues on delete cascade,
  name text not null, crest_url text
);
create table team_players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid references profiles, display_name text not null,
  unique (team_id, user_id)
);
create table matches (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues on delete cascade,
  home_team_id uuid not null references teams,
  away_team_id uuid not null references teams,
  kickoff_at timestamptz, venue_id uuid references venues, matchweek int,
  status text not null default 'scheduled'
    check (status in ('scheduled','live','final','postponed')),
  referee_id uuid references profiles,
  home_score int, away_score int
);
create table match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  type text not null check (type in ('goal','yellow','red')),
  team_id uuid references teams, player_id uuid references profiles,
  player_name text, minute int,
  created_by uuid references profiles, created_at timestamptz default now()
);
create table referee_assignments (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null default 'offered' check (status in ('offered','accepted','declined')),
  unique (match_id, user_id)
);
create table rsvps (
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null check (status in ('in','out','maybe')),
  updated_at timestamptz default now(), primary key (match_id, user_id)
);
create table role_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  role text not null check (role in
    ('association_manager','league_manager','team_manager','captain','referee','player')),
  scope_type text not null check (scope_type in ('association','league','team')),
  scope_id uuid not null,
  unique (user_id, role, scope_type, scope_id)
);

-- ── permission helpers (SECURITY DEFINER, fixed search_path) ──
create or replace function public.has_grant(_role text, _stype text, _sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from role_grants g
    where g.user_id = auth.uid() and g.role=_role and g.scope_type=_stype and g.scope_id=_sid);
$$;

create or replace function public.can_manage_league(_league uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select has_grant('league_manager','league',_league)
    or exists (select 1 from leagues l join role_grants g
      on g.scope_type='association' and g.scope_id=l.association_id
      where l.id=_league and g.user_id=auth.uid() and g.role='association_manager');
$$;

create or replace function public.is_match_referee(_match uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from matches m where m.id=_match and m.referee_id=auth.uid())
      or exists (select 1 from referee_assignments a
        where a.match_id=_match and a.user_id=auth.uid() and a.status='accepted');
$$;

-- ── standings view (projection over final matches) ───────────
create or replace view v_standings
with (security_invoker = on) as
with r as (
  select league_id, home_team_id team_id, home_score gf, away_score ga,
    case when home_score>away_score then 3 when home_score=away_score then 1 else 0 end pts,
    (home_score>away_score)::int w,(home_score=away_score)::int d,(home_score<away_score)::int l
  from matches where status='final' and home_score is not null and away_score is not null
  union all
  select league_id, away_team_id, away_score, home_score,
    case when away_score>home_score then 3 when away_score=home_score then 1 else 0 end,
    (away_score>home_score)::int,(away_score=home_score)::int,(away_score<home_score)::int
  from matches where status='final' and home_score is not null and away_score is not null
)
select t.league_id, t.id team_id, t.name,
  count(r.*) played, coalesce(sum(r.w),0) won, coalesce(sum(r.d),0) drawn,
  coalesce(sum(r.l),0) lost, coalesce(sum(r.gf),0) gf, coalesce(sum(r.ga),0) ga,
  coalesce(sum(r.gf-r.ga),0) gd, coalesce(sum(r.pts),0) pts
from teams t left join r on r.team_id=t.id
group by t.league_id, t.id, t.name
order by pts desc, gd desc, gf desc, t.name;

-- ── RLS: public read for league content; writes are role-gated ──
alter table associations enable row level security;
alter table seasons enable row level security;
alter table leagues enable row level security;
alter table venues enable row level security;
alter table teams enable row level security;
alter table team_players enable row level security;
alter table matches enable row level security;
alter table match_events enable row level security;
alter table referee_assignments enable row level security;
alter table rsvps enable row level security;
alter table role_grants enable row level security;
alter table association_members enable row level security;

-- public (anon + authed) READ on league content
drop policy if exists pub_read on associations;
create policy pub_read on associations for select using (true);
drop policy if exists pub_read on seasons;
create policy pub_read on seasons       for select using (true);
drop policy if exists pub_read on leagues;
create policy pub_read on leagues       for select using (true);
drop policy if exists pub_read on venues;
create policy pub_read on venues        for select using (true);
drop policy if exists pub_read on teams;
create policy pub_read on teams         for select using (true);
drop policy if exists pub_read on team_players;
create policy pub_read on team_players  for select using (true);
drop policy if exists pub_read on matches;
create policy pub_read on matches       for select using (true);
drop policy if exists pub_read on match_events;
create policy pub_read on match_events  for select using (true);
drop policy if exists pub_read on role_grants;
create policy pub_read on role_grants   for select using (true);
drop policy if exists pub_read on referee_assignments;
create policy pub_read on referee_assignments for select using (true);

-- referee/manager may write the granular log
drop policy if exists ev_write on match_events;
create policy ev_write on match_events for all
  using (is_match_referee(match_id)
         or can_manage_league((select league_id from matches m where m.id=match_id)))
  with check (is_match_referee(match_id)
         or can_manage_league((select league_id from matches m where m.id=match_id)));

-- referee/manager may finalize the match (score + status)
drop policy if exists match_write on matches;
create policy match_write on matches for update
  using (is_match_referee(id) or can_manage_league(league_id))
  with check (is_match_referee(id) or can_manage_league(league_id));

-- a referee manages their own assignment (pick up / accept / decline)
drop policy if exists ra_self on referee_assignments;
create policy ra_self on referee_assignments for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- a player sets their own availability
drop policy if exists rsvp_self on rsvps;
create policy rsvp_self on rsvps for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists rsvp_read on rsvps;
create policy rsvp_read on rsvps for select using (true);
