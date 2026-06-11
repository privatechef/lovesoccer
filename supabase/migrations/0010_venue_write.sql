-- 0010_venue_write.sql — milestone 6: organizers manage venues (MASTER §5).
drop policy if exists venue_write on venues;
create policy venue_write on venues for all
  using (
    has_grant('association_manager','association', association_id)
    or deputy_can('manageVenues')
    or exists (select 1 from role_grants g join leagues l
        on g.scope_type = 'league' and g.scope_id = l.id
      where g.user_id = auth.uid() and g.role = 'league_manager'
        and l.association_id = venues.association_id)
  )
  with check (
    has_grant('association_manager','association', association_id)
    or deputy_can('manageVenues')
    or exists (select 1 from role_grants g join leagues l
        on g.scope_type = 'league' and g.scope_id = l.id
      where g.user_id = auth.uid() and g.role = 'league_manager'
        and l.association_id = venues.association_id)
  );
