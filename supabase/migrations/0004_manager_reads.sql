-- 0004_manager_reads.sql — an association manager may read the profiles of
-- people who requested to join, or belong to, their association (needed to
-- vet join requests, II.5). Profiles stay self-only for everyone else.
drop policy if exists profiles_assoc_manager_read on profiles;
create policy profiles_assoc_manager_read on profiles for select using (
  exists (select 1 from membership_requests r
    where r.player_id = profiles.id
      and has_grant('association_manager','association', r.association_id))
  or exists (select 1 from association_members m
    where m.user_id = profiles.id
      and has_grant('association_manager','association', m.association_id))
);
