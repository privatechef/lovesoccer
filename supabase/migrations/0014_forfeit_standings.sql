-- 0014 — forfeits count in the table (a forfeit is an official 3-0 style result).
-- v_standings now reads status in ('final','forfeit'); shape unchanged.
create or replace view v_standings
with (security_invoker = on) as
with r as (
  select league_id, home_team_id team_id, home_score gf, away_score ga,
    case when home_score>away_score then 3 when home_score=away_score then 1 else 0 end pts,
    (home_score>away_score)::int w,(home_score=away_score)::int d,(home_score<away_score)::int l
  from matches where status in ('final','forfeit') and home_score is not null and away_score is not null
  union all
  select league_id, away_team_id, away_score, home_score,
    case when away_score>home_score then 3 when away_score=home_score then 1 else 0 end,
    (away_score>home_score)::int,(away_score=home_score)::int,(away_score<home_score)::int
  from matches where status in ('final','forfeit') and home_score is not null and away_score is not null
)
select t.league_id, t.id team_id, t.name,
  count(r.*) played, coalesce(sum(r.w),0) won, coalesce(sum(r.d),0) drawn,
  coalesce(sum(r.l),0) lost, coalesce(sum(r.gf),0) gf, coalesce(sum(r.ga),0) ga,
  coalesce(sum(r.gf-r.ga),0) gd, coalesce(sum(r.pts),0) pts
from teams t left join r on r.team_id=t.id
group by t.league_id, t.id, t.name
order by pts desc, gd desc, gf desc, t.name;
