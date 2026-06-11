-- 0007_roster_write.sql — team managers (and league/association managers)
-- maintain their team's roster (C3; milestone-8 start).
drop policy if exists tp_manager_write on team_players;
create policy tp_manager_write on team_players for all
  using (
    has_grant('team_manager','team', team_id)
    or can_manage_league((select t.league_id from teams t where t.id = team_id))
  )
  with check (
    has_grant('team_manager','team', team_id)
    or can_manage_league((select t.league_id from teams t where t.id = team_id))
  );
