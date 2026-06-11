-- 0009_claims.sql — milestone 5: claims + deputies groundwork (MASTER Part III/§5).

-- widen the role model to the full MASTER set
alter table role_grants drop constraint if exists role_grants_role_check;
alter table role_grants add constraint role_grants_role_check
  check (role in ('association_manager','deputy','league_manager','club_owner',
                  'team_manager','captain','referee','player'));
alter table role_grants drop constraint if exists role_grants_scope_type_check;
alter table role_grants add constraint role_grants_scope_type_check
  check (scope_type in ('association','league','club','team'));
alter table role_grants add column rights jsonb;          -- deputy only
alter table role_grants add column granted_by uuid references profiles;

create table claims (
  id uuid primary key default gen_random_uuid(),
  claimant_id uuid not null references profiles,
  role text not null, scope_type text not null, scope_id uuid not null, contact text,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  resolved_by uuid references profiles,
  created_at timestamptz not null default now(), resolved_at timestamptz
);

-- helpers (MASTER §5)
create or replace function public.deputy_can(_right text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from role_grants
    where user_id = auth.uid() and role = 'deputy'
      and coalesce((rights ->> _right)::boolean, false));
$$;

create or replace function public.is_member_of(_assoc uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from association_members
    where association_id = _assoc and user_id = auth.uid() and status = 'active');
$$;

-- resolve any grant scope to its association (for tenant-correct gating)
create or replace function public.scope_association(_stype text, _sid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select case _stype
    when 'association' then _sid
    when 'league' then (select association_id from leagues where id = _sid)
    when 'club'   then (select association_id from clubs   where id = _sid)
    when 'team'   then (select l.association_id from teams t join leagues l on l.id = t.league_id where t.id = _sid)
  end;
$$;

create or replace function public.can_resolve_claim(_stype text, _sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select has_grant('association_manager','association', scope_association(_stype, _sid))
      or deputy_can('approveClaims');
$$;

alter table claims enable row level security;
drop policy if exists claim_insert on claims;
create policy claim_insert on claims for insert
  with check (claimant_id = auth.uid() and status = 'pending');
drop policy if exists claim_read on claims;
create policy claim_read on claims for select
  using (claimant_id = auth.uid() or can_resolve_claim(scope_type, scope_id));
drop policy if exists claim_decline on claims;
create policy claim_decline on claims for update
  using (can_resolve_claim(scope_type, scope_id))
  with check (can_resolve_claim(scope_type, scope_id));

-- privilege-granting → SECURITY DEFINER RPC; auto-declines competing claims
create or replace function public.approve_claim(_claim_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c claims;
begin
  select * into c from claims where id = _claim_id and status = 'pending';
  if c is null then raise exception 'no such pending claim'; end if;
  if not can_resolve_claim(c.scope_type, c.scope_id) then raise exception 'not authorized'; end if;
  insert into role_grants (user_id, role, scope_type, scope_id, granted_by)
    values (c.claimant_id, c.role, c.scope_type, c.scope_id, auth.uid())
    on conflict do nothing;
  update claims set status = 'approved', resolved_by = auth.uid(), resolved_at = now()
    where id = _claim_id;
  update claims set status = 'declined', resolved_by = auth.uid(), resolved_at = now()
    where status = 'pending' and id <> _claim_id
      and role = c.role and scope_type = c.scope_type and scope_id = c.scope_id;
end $$;

-- managers may also read claimants' profiles (extends 0004's pattern)
drop policy if exists profiles_claim_resolver_read on profiles;
create policy profiles_claim_resolver_read on profiles for select using (
  exists (select 1 from claims c
    where c.claimant_id = profiles.id and can_resolve_claim(c.scope_type, c.scope_id))
);
