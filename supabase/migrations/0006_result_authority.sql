-- 0006_result_authority.sql — MASTER.md §6 / milestone 4: results are submitted
-- by the referee and confirmed (or disputed) by a manager before they're final.

alter table matches add column result_status text not null default 'pending'
  check (result_status in ('pending','submitted','confirmed','disputed'));
alter table matches add column submitted_by uuid references profiles;
alter table matches add column confirmed_by uuid references profiles;

-- widen the status check to include forfeit
alter table matches drop constraint if exists matches_status_check;
alter table matches add constraint matches_status_check
  check (status in ('scheduled','live','final','postponed','forfeit'));

-- the seeded official record predates the workflow — mark it confirmed
update matches set result_status = 'confirmed' where status = 'final';

-- eligibility: a manager of either team, or a league/association manager
create or replace function public.can_confirm_result(_match uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from matches m where m.id = _match
    and (has_grant('team_manager','team', m.home_team_id)
      or has_grant('team_manager','team', m.away_team_id)
      or can_manage_league(m.league_id)));
$$;

-- referee (or league manager) submits a result; never finalizes directly
create or replace function public.submit_result(_match uuid, _home int, _away int)
returns void language plpgsql security definer set search_path = public as $$
declare m matches;
begin
  select * into m from matches where id = _match;
  if m is null then raise exception 'no such match'; end if;
  if not (is_match_referee(_match) or can_manage_league(m.league_id)) then
    raise exception 'not authorized';
  end if;
  if m.result_status = 'confirmed' then raise exception 'result already confirmed'; end if;
  if _home is null or _away is null or _home < 0 or _away < 0 then
    raise exception 'invalid score';
  end if;
  update matches set home_score = _home, away_score = _away,
    result_status = 'submitted', submitted_by = auth.uid(), confirmed_by = null
    where id = _match;
end $$;

-- a manager confirms: the result becomes official (status final)
create or replace function public.confirm_result(_match uuid)
returns void language plpgsql security definer set search_path = public as $$
declare m matches;
begin
  select * into m from matches where id = _match;
  if m is null then raise exception 'no such match'; end if;
  if not can_confirm_result(_match) then raise exception 'not authorized'; end if;
  if m.result_status <> 'submitted' then raise exception 'no submitted result to confirm'; end if;
  update matches set status = 'final', result_status = 'confirmed', confirmed_by = auth.uid()
    where id = _match;
end $$;

-- a manager disputes: surfaced to the league; standings untouched
create or replace function public.dispute_result(_match uuid)
returns void language plpgsql security definer set search_path = public as $$
declare m matches;
begin
  select * into m from matches where id = _match;
  if m is null then raise exception 'no such match'; end if;
  if not can_confirm_result(_match) then raise exception 'not authorized'; end if;
  if m.result_status <> 'submitted' then raise exception 'no submitted result to dispute'; end if;
  update matches set result_status = 'disputed' where id = _match;
end $$;

-- tighten direct match updates to league/association managers; referees now go
-- through submit_result (the old policy let a referee set status='final' directly)
drop policy if exists match_write on matches;
create policy match_write on matches for update
  using (can_manage_league(league_id))
  with check (can_manage_league(league_id));
