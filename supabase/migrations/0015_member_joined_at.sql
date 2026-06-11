-- 0015 — association_members.joined_at (MASTER Part III shape; the Session-1
-- slice omitted it). Existing rows backfill to now(), which is when they were
-- in fact created — all memberships to date were granted today.
alter table association_members
  add column joined_at timestamptz not null default now();
