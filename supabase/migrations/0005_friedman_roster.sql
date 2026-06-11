-- 0005_friedman_roster.sql — Friedman FC roster from reference/CrescentCityLeague.jsx
-- ROSTERS (MASTER.md §10 open item). user_id null = unclaimed placeholder names;
-- players claim them when accounts link up (later milestone).
insert into team_players (team_id, display_name)
select t.id, n.display_name
from teams t
join leagues l on l.id = t.league_id
cross join (values
  ('Jonathan Friedman'), ('Martin'), ('Aaron Zagory'), ('Abdurrahman Korkmaz'), ('Adam Hill'),
  ('Ari Chalew'), ('Eric Lonseth'), ('Fadi Malkawi'), ('Graham Bosworth'), ('Jimmy Miller'),
  ('Jonathan Tabak'), ('Joost Morsink'), ('Moath Hammad'), ('Nathan Fennell'), ('Ned McGowan'),
  ('Nick Mastagni'), ('Patrick Jackson'), ('Scott Teesdale'), ('Stephen Smith'), ('Steven Miles'),
  ('Tom Trouve'), ('William Bolanos')
) as n(display_name)
where t.name = 'Friedman FC' and l.slug = 'over-40-friday';
