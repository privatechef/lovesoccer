-- 0003_identity.sql — MASTER.md Part II (IDENTITY) entrance layer, additive.

-- II.4 — the user's home context
alter table profiles add column default_association uuid references associations;

-- II.5 — join pipeline: request → approve → member
create table membership_requests (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  player_id uuid not null references profiles,
  status text not null default 'pending'
    check (status in ('pending','approved','declined','withdrawn')),
  message text,
  decided_by uuid references profiles,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
-- one live pending request per (association, player)
create unique index membership_requests_one_pending
  on membership_requests (association_id, player_id) where status = 'pending';

alter table membership_requests enable row level security;

-- a player files and reads their own requests; may withdraw a pending one
drop policy if exists mr_self_insert on membership_requests;
create policy mr_self_insert on membership_requests for insert
  with check (player_id = auth.uid() and status = 'pending');
drop policy if exists mr_self_read on membership_requests;
create policy mr_self_read on membership_requests for select
  using (player_id = auth.uid());
drop policy if exists mr_self_withdraw on membership_requests;
create policy mr_self_withdraw on membership_requests for update
  using (player_id = auth.uid() and status = 'pending')
  with check (player_id = auth.uid() and status = 'withdrawn');

-- association managers read and decide requests for their association
drop policy if exists mr_manager_read on membership_requests;
create policy mr_manager_read on membership_requests for select
  using (has_grant('association_manager','association',association_id));
drop policy if exists mr_manager_decide on membership_requests;
create policy mr_manager_decide on membership_requests for update
  using (has_grant('association_manager','association',association_id))
  with check (has_grant('association_manager','association',association_id));

-- approval grants membership — privilege-granting, so it goes through a
-- SECURITY DEFINER RPC (MASTER.md §5), never a raw insert.
create or replace function public.approve_membership_request(_request uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r membership_requests;
begin
  select * into r from membership_requests where id = _request and status = 'pending';
  if r is null then raise exception 'no such pending request'; end if;
  if not has_grant('association_manager','association', r.association_id) then
    raise exception 'not authorized';
  end if;
  insert into association_members (association_id, user_id)
    values (r.association_id, r.player_id)
    on conflict (association_id, user_id) do update set status = 'active';
  update membership_requests
    set status = 'approved', decided_by = auth.uid(), decided_at = now()
    where id = _request;
end $$;

-- members can read their own membership rows (needed for landing logic);
-- association managers see their association's roster.
drop policy if exists am_self_read on association_members;
create policy am_self_read on association_members for select
  using (user_id = auth.uid());
drop policy if exists am_manager_read on association_members;
create policy am_manager_read on association_members for select
  using (has_grant('association_manager','association',association_id));
