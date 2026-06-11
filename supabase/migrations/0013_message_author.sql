-- 0013 — denormalized author name on messages: members can read each other's
-- chat without opening profile rows (which carry phone/dob) to all co-members.
alter table messages add column author_name text;
