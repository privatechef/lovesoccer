-- 0012 — members of an association may read the profile (name) of anyone
-- actively listed as a free agent there; listing yourself is asking to be found.
drop policy if exists profiles_free_agent_read on profiles;
create policy profiles_free_agent_read on profiles for select using (
  exists (select 1 from free_agents fa
    where fa.user_id = profiles.id and fa.active and is_member_of(fa.association_id))
);
