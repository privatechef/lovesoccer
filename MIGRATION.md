# LoveSoccer — Migration Brief (v3)

> Platform: **LoveSoccer** (`lovesoccer.app`). Crescent City Soccer (CCS) is the **first association** on it, addressed at `lovesoccer.app/css`.

> Source of truth for turning the `reference/CrescentCityLeague.jsx` prototype into a real
> Next.js + Supabase application. Read this before writing feature code. Treat the schema and
> policies here as a **proposal to refine**, not gospel — but the *decisions* in §2 are locked
> unless we explicitly revisit them.

**Changed since v2:** the app is now **multi-tenant from day one, path-based**. The platform is **LoveSoccer** (`lovesoccer.app`); each association lives at a path (`lovesoccer.app/<slug>`, CCS = `/css`, slug = the league's own abbreviation), with global identity + per-tenant membership and RLS as the isolation boundary (see §2a). Subdomains and custom domains are a **later premium tier**, not day one. `associations` carries `slug`/branding/custom-domain; `association_members` is the membership boundary; tenancy folds into milestone 1.

**Changed since v1:** venues are now a built feature (places with address/notes/coordinates,
per-game assignment, device-maps directions) and carry a `manageVenues` delegated right; the
**badge system** is captured as a designed-for backlog item that must compute from real data
(§4 Badges, §6, §9 milestone 11) instead of the prototype's fabricated/hash logic.

---

## 1. Purpose & guiding principles

The prototype is a complete, opinionated UX spec with **session-only state and a single hardcoded user ("You")**. It proves the experience; it proves nothing about multi-user truth. This migration exists to make **two phones show the same data**, with **real identity** and **server-triggered notifications**.

Principles:

1. **Permissions live in the database, not the app.** Every "can X do Y" is a Postgres Row-Level Security (RLS) policy. The app may *also* hide buttons, but the DB is the enforcement boundary. This kills the prototype's impersonation hole (roles were derived by matching the literal string `"You"`).
2. **Events are the detail log; confirmed results are the official record.** Standings, stats, **and badges** are *projections*, never hand-edited.
3. **Keep component signatures stable.** Port screens by swapping `useState` seeds for data hooks behind the *same* props. Do not rewrite the UI.
4. **Ship vertical slices.** A slice that round-trips across two real logins beats ten screens that don't persist.

---

## 2. Architectural decisions (locked)

| Decision | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router)** on Vercel | Server components keep keys server-side; route handlers give webhook endpoints for notifications. |
| Backend | **Supabase** (Postgres + Auth + RLS + Realtime) | Auth and data in one system → RLS reads `auth.uid()` with no bridge. |
| Auth (now) | **Email magic link** | Zero external dependency; unblocks building today. |
| Auth (target) | **Phone / SMS OTP** | Matches amateur-soccer audience; same channel as notifications. Switch is config, not rewrite. |
| Notifications | **Twilio SMS** via Supabase Edge Function | Highest-value player feature; A2P 10DLC registration started in parallel. |
| Directions | **Device maps app via a `maps` URL** (no key) | `https://www.google.com/maps/dir/?api=1&destination=…` opens Apple/Google Maps. An *embedded* map later needs a tiles key (Mapbox/Google static) — deferred. |
| Data client | `@supabase/ssr` (+ `@supabase/supabase-js`) | Current App-Router-correct session handling. |
| Migrations | `supabase` CLI, versioned in `supabase/migrations/` | Reviewable, in git. **Not** via a writable agent/MCP. |
| Tenancy | **Multi-tenant from day one, path-based.** Each association lives at `lovesoccer.app/<slug>` (CCS = `/css`); `association_id` on every tenant-scoped table. | The product is a platform many associations run on; retrofitting tenancy later is brutal. |
| Identity model | **Global identity, per-tenant membership.** One account (email/phone) can belong to many associations. | A referee/player can be in several leagues; per-tenant accounts create duplicate-account hell. |
| Isolation boundary | **RLS via membership** (`is_member_of`), not the URL path. | The path is routing/branding; the DB is the real boundary. |
| Routing | **Next.js dynamic segment** `app/[assoc]` resolves slug → association; no wildcard DNS. | Simplest multi-tenant routing; subdomains/custom domains are a later tier. |

---

## 2a. Multi-tenancy & path-based routing (read early)

The product is a platform many associations run on, each isolated. Planned in now — retrofitting tenancy is brutal. **LoveSoccer** is the umbrella brand; each association lives at a path under it.

**Tenant = association, addressed by path.** Each association lives at `lovesoccer.app/<slug>`, where the slug is the league's own abbreviation — CCS = `lovesoccer.app/css`; a future Monterey Peninsula Soccer League = `lovesoccer.app/mpsl`. Paths-first means **no wildcard DNS, no per-tenant TLS, no Host-header middleware** — one domain, one deployment, ships fastest.

**Identity is global; membership is per-tenant.** One Supabase account can belong to several associations via `association_members`. "Select your association" is *context selection*, not a separate account. (Rejected: isolated per-tenant accounts — duplicate accounts for refs/players in multiple leagues; blocks a shared account hub.)

**The path is routing + branding, not security.** Isolation is enforced by **RLS via `is_member_of()`** on private data: a user can only read private rows of associations they belong to, whatever the URL says. Public surfaces (standings, fixtures, venues, badges, public team/club pages) are public-read by design.

**Routing (Next.js).** A dynamic segment `app/[assoc]/…` carries the slug; resolve slug→association once per request (cache it), reject unknown/reserved slugs, put `association_id` in request context. No `Host` parsing, no wildcard DNS, no middleware tenancy.

**Auth.** Single domain → one Supabase session cookie covers everything. Site URL = `https://lovesoccer.app`; redirect allowlist = `https://lovesoccer.app/**` (plus the `*.vercel.app/**` preview URL during the build). No cross-subdomain cookie juggling.

**Two surfaces, two design registers:**
- **`lovesoccer.app/` — the homepage.** Warm, human, emotional: what LoveSoccer is, "find your association," "run your league here." This is **not** the monospace data-terminal — it sells the feeling. A minimal placeholder ships in milestone 1; the full marketing site is later.
- **`lovesoccer.app/<slug>` — an association app.** The precise §3a data-terminal, themed with that association's branding (CCS keeps the red fleur and its colors via `associations.branding`).

**URL scheme:**
- `lovesoccer.app/` — marketing homepage.
- `lovesoccer.app/associations` — directory of associations on the platform (CCS first). *(later)*
- `lovesoccer.app/<slug>` — a tenant (CCS = `/css`). Public pages are shareable & SEO-worthy: `/css/leagues/friday-over-40`, `/css/teams/friedman-fc`, `/css/match/{id}`; private app behind login.
- **Reserved slugs** (never assignable): `www, app, api, auth, admin, login, logout, profile, account, associations, start, assets, static, status, docs, help, blog, mail, staging, dev`.
- **Subdomains / custom domains** (later premium tier): `crescentcity.lovesoccer.app`, or a vanity `crescentcitysoccer.app` → mapped via `associations.custom_domain`. Sold as a branded upgrade, not built day one.

**Onboarding a new association:** creator picks a slug (validated `^[a-z0-9-]{2,30}$`, reserved-checked), name, branding; becomes `association_manager` (writes `association_members` + `role_grants`); seed defaults. This is the `/start` flow. *(later)*

**Billing unit (later):** the association is the unit of any plan/subscription.

---

## 3. Auth & identity

- `auth.users` is Supabase-managed. Mirror into `public.profiles` via a trigger on insert.
- `profiles.id == auth.users.id`. The app never again references a string username for authz; it uses `auth.uid()`.
- `dob` lives on `profiles` because **age is a real competition rule** (the flagship division is Over-40). Eligibility checks read it.
- **Profiles are global** (one identity across associations). Tenant belonging lives in `association_members` (§4). **The full entrance doctrine — one door at `/login`, magic-link-only, progressive profiling, `default_association` landing, and the join pipeline (request → approve → free agent → team) — is specified in `IDENTITY.md` (milestone-2 scope).** Single domain, so one session cookie spans the whole app; redirect allowlist is `https://lovesoccer.app/**` (§2a).

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '', phone text,
  position text, foot text, dob date, country text, avatar_url text,
  created_at timestamptz not null default now()
);

create function handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();
```

---

## 4. Data model

Text + `check` constraints for iteration speed; promote to enums once stable. All ids `uuid default gen_random_uuid()`, timestamps `timestamptz default now()`.

### Structure
```sql
create table associations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,              -- URL path = the league's own abbreviation: 'css' -> lovesoccer.app/css
  name text not null,                     -- "Crescent City Soccer"
  branding jsonb not null default '{}',   -- {logo_url, primary_color, ...}
  custom_domain text unique,              -- optional vanity domain (later)
  status text not null default 'active' check (status in ('active','suspended','setup')),
  created_at timestamptz not null default now()
);
-- slug: ^[a-z0-9-]{3,30}$, not in reserved list (www, app, api, auth, admin, cdn, assets, static, status, docs, help, blog, mail, staging, dev).

create table association_members (       -- tenant membership boundary (base belonging)
  association_id uuid not null references associations on delete cascade,
  user_id uuid not null references profiles,
  joined_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active','invited','removed')),
  primary key (association_id, user_id)
);

create table seasons (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, starts_on date, ends_on date,
  is_current boolean not null default false
);

create table leagues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  season_id uuid references seasons,
  name text not null,
  format jsonb not null default '{}',     -- {rounds:1|2, playoffs:{...}}
  age_min int,                            -- 40 for Over-40; null = open
  default_venue_id uuid                   -- optional league default (FK added after venues)
);

create table clubs (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, founded int, city text, crest_url text
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues,
  club_id uuid references clubs,          -- null = standalone ("solo") team
  name text not null, crest_url text
);
```

### Venues (built feature)
A venue is a **place**: name, address, a field/parking note, and optional coordinates. Directions
open the device maps app (precise coords when present, else the address). A match references one
venue; the prototype's per-game override is simply `matches.venue_id`.

```sql
create table venues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null,
  address text,
  note text,                              -- "Field 3 · parking off Marconi"
  lat double precision, lng double precision
);
alter table leagues add constraint leagues_default_venue_fk
  foreign key (default_venue_id) references venues;
```

### People on teams
```sql
create table team_players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid references profiles,       -- null = unclaimed placeholder name
  display_name text not null,
  status text not null default 'active' check (status in ('active','passive','paid')),
  unique (team_id, user_id)
);

create table follows (
  user_id uuid not null references profiles,
  team_id uuid not null references teams on delete cascade,
  primary key (user_id, team_id)
);
```

### Matches & events (see §6)
```sql
create table matches (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues,
  season_id uuid references seasons,
  home_team_id uuid not null references teams,
  away_team_id uuid not null references teams,
  kickoff_at timestamptz,
  venue_id uuid references venues,        -- the game's place (set by organizer)
  matchweek int,
  status text not null default 'scheduled'
    check (status in ('scheduled','live','final','postponed','forfeit')),
  referee_id uuid references profiles,
  home_score int, away_score int,         -- official, written on confirm (projection cache)
  result_status text not null default 'pending'
    check (result_status in ('pending','submitted','confirmed','disputed')),
  submitted_by uuid references profiles, confirmed_by uuid references profiles
);

create table match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  type text not null check (type in ('goal','own_goal','yellow','red','assist')),
  team_id uuid references teams,
  player_id uuid references profiles,     -- null = "Unknown — set scorer later"
  minute int,                             -- null = minutes-off mode
  created_by uuid references profiles, created_at timestamptz default now()
);
```

### Engagement
```sql
create table rsvps (
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null check (status in ('in','out','maybe')),
  updated_at timestamptz default now(),
  primary key (match_id, user_id)
);
create table messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid references profiles, body text not null, created_at timestamptz default now()
);
-- NOTE: superseded by the obligations/payments ledger in PAYMENTS.md (ships milestone 8).
-- Kept here only as the minimal placeholder shape; do NOT build this table — build PAYMENTS.md §3.
create table dues (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams, season_id uuid references seasons,
  user_id uuid references profiles, amount_cents int,
  status text not null default 'unpaid' check (status in ('paid','unpaid','waived')), note text
);
create table free_agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles, league_id uuid references leagues,
  note text, active boolean not null default true, created_at timestamptz default now()
);
```

### Roles, claims, referees (see §5)
```sql
create table role_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  role text not null check (role in
    ('association_manager','deputy','league_manager','club_owner','team_manager','captain','referee','player')),
  scope_type text not null check (scope_type in ('association','league','club','team')),
  scope_id uuid not null,
  rights jsonb,    -- deputy only; keys below
  granted_by uuid references profiles, created_at timestamptz default now(),
  unique (user_id, role, scope_type, scope_id)
);

create table claims (
  id uuid primary key default gen_random_uuid(),
  claimant_id uuid not null references profiles,
  role text not null, scope_type text not null, scope_id uuid not null, contact text,
  status text not null default 'pending' check (status in ('pending','approved','declined')),
  resolved_by uuid references profiles, created_at timestamptz default now(), resolved_at timestamptz
);

create table league_referees (
  league_id uuid not null references leagues on delete cascade,
  user_id uuid not null references profiles, primary key (league_id, user_id)
);
create table referee_applications (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues, user_id uuid not null references profiles,
  status text not null default 'pending' check (status in ('pending','accepted','declined'))
);
create table referee_assignments (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null default 'offered' check (status in ('offered','accepted','declined')),
  unique (match_id, user_id)
);
```

**Deputy rights catalog** (keys in `role_grants.rights`, mirrored from the prototype's `ASSOC_RIGHTS`):
`createLeagues, deleteLeagues, approveClaims, manageReferees, manageVenues, inviteLeagueManagers, deleteClubs, deleteTeams`.

### Badges (designed-for; built in milestone 11 — see §6)
The prototype's badges are **decorative and partly fabricated** (referee stats come from a hash, not games). In the real app, **a badge is a projection over real data** and is awarded by a server-side evaluator, never by hand. The catalog is data-driven so adding a badge is a row, not code.

```sql
create table badge_defs (
  key text primary key,                   -- 'centurion','golden_boot','clean_record_5'
  association_id uuid references associations,  -- null = global default catalog; non-null = association-specific
  name text not null,                      -- "Centurion"
  description text,                        -- earning text shown in-app
  family text,                             -- 'appearances','scoring','keeping','spirit','honours','manager','referee','nola'
  tier text,                               -- bronze|silver|gold|onyx (null = untiered)
  scope text not null default 'player' check (scope in ('player','team','club')),
  art_url text,                            -- embroidered-patch image (Supabase Storage / CDN)
  criteria jsonb not null default '{}',    -- machine-readable rule, e.g. {metric:'appearances', gte:100}
  active boolean not null default true
);

create table badge_awards (
  id uuid primary key default gen_random_uuid(),
  badge_key text not null references badge_defs,
  user_id uuid references profiles,        -- player/manager/referee awards
  team_id uuid references teams,           -- team/club honours (exactly one of user_id/team_id)
  season_id uuid references seasons,       -- null = lifetime
  awarded_at timestamptz not null default now(),
  meta jsonb,                              -- provenance: {match_id, count, ...}
  unique (badge_key, user_id, team_id, season_id)
);
```

---

## 5. The role / permission model + RLS (the crux)

The prototype's 7-tier hierarchy (association manager → league manager → club owner → team manager → captain → player, plus referee cross-cutting, plus deputy with delegated rights) collapses into **one `role_grants` table** that every policy reads through helper functions.

```sql
create function has_grant(_role text, _scope_type text, _scope_id uuid)
returns boolean language sql stable security definer as $$
  select exists (select 1 from role_grants
    where user_id = auth.uid() and role = _role and scope_type = _scope_type and scope_id = _scope_id);
$$;
create function is_association_manager() returns boolean language sql stable security definer as $$
  select exists (select 1 from role_grants where user_id = auth.uid() and role = 'association_manager');
$$;
create function deputy_can(_right text) returns boolean language sql stable security definer as $$
  select exists (select 1 from role_grants
    where user_id = auth.uid() and role = 'deputy' and coalesce((rights ->> _right)::boolean, false));
$$;
create function is_member_of(_assoc uuid) returns boolean language sql stable security definer as $$
  select exists (select 1 from association_members
    where association_id = _assoc and user_id = auth.uid() and status = 'active');
$$;
```

**Representative policies** (the rest follow the same shape):

```sql
-- Public read of league surfaces (tables/fixtures/venues/badges are public-facing).
alter table matches enable row level security;
create policy match_read on matches for select using (true);
create policy match_write on matches for update using (
  referee_id = auth.uid() or has_grant('league_manager','league',league_id) or is_association_manager());

-- Venues: anyone reads (players need directions); organizers write.
alter table venues enable row level security;
create policy venue_read on venues for select using (true);
create policy venue_write on venues for all using (
  is_association_manager()
  or deputy_can('manageVenues')
  or exists (select 1 from role_grants where user_id = auth.uid() and role = 'league_manager')
) with check (
  is_association_manager()
  or deputy_can('manageVenues')
  or exists (select 1 from role_grants where user_id = auth.uid() and role = 'league_manager'));

-- Assigning a game's venue is part of match_write above (sets matches.venue_id), gated by
-- league_manager / association_manager / deputy_can('manageVenues').

-- Match events: only the assigned referee (live) or a league manager may write.
alter table match_events enable row level security;
create policy event_read on match_events for select using (true);
create policy event_write on match_events for insert with check (
  exists (select 1 from matches m where m.id = match_id
    and (m.referee_id = auth.uid() or has_grant('league_manager','league',m.league_id))));

-- RSVPs: you write your own.
alter table rsvps enable row level security;
create policy rsvp_self on rsvps for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Claims: anyone authed files; only approvers resolve. Grants happen via RPC, not raw insert.
alter table claims enable row level security;
create policy claim_insert on claims for insert with check (claimant_id = auth.uid());
create policy claim_read on claims for select using (
  claimant_id = auth.uid() or is_association_manager() or deputy_can('approveClaims'));

-- Badges: catalog + awards are public-readable; awards are inserted ONLY by the evaluator
-- (security definer / service role). Users can never self-award.
alter table badge_defs enable row level security;
alter table badge_awards enable row level security;
create policy badgedef_read on badge_defs for select using (true);
create policy badgeaward_read on badge_awards for select using (true);
-- (no user insert/update/delete policies on badge_awards)
```

**Tenant isolation.** Private tables (`messages`, `dues`, `rsvps`, `claims`, `team_players`, `free_agents`, `referee_assignments`) must additionally gate reads/writes by `is_member_of(association_id)`, resolving the row's association through its team/league. Public surfaces (standings, fixtures, venues, badges, public team/club pages) stay public-read. The URL path never grants access — membership does.

**Privilege-granting mutations go through `security definer` RPCs**, never raw inserts (one place to check authorization):

```sql
create function approve_claim(_claim_id uuid) returns void language plpgsql security definer as $$
declare c claims;
begin
  select * into c from claims where id = _claim_id and status = 'pending';
  if c is null then raise exception 'no such pending claim'; end if;
  if not (is_association_manager() or deputy_can('approveClaims')) then raise exception 'not authorized'; end if;
  insert into role_grants(user_id, role, scope_type, scope_id, granted_by)
    values (c.claimant_id, c.role, c.scope_type, c.scope_id, auth.uid()) on conflict do nothing;
  update claims set status='approved', resolved_by=auth.uid(), resolved_at=now() where id=_claim_id;
  -- TODO: auto-decline competing pending claims for the same scope (see §11).
end $$;
```

---

## 6. Event sourcing, result authority & badges

Standings/stats are projections — keep that, and add the **result-confirmation workflow** the prototype lacks (today a score is an uncontested single write).

- A referee (or league manager) logs `match_events` and sets `result_status='submitted'` with `home_score/away_score`.
- The opposing team manager confirms → `result_status='confirmed'`, `status='final'`. Dispute → `'disputed'`, surfaced to the league manager.
- **Standings read only from `final/confirmed` matches.** Provide a `standings` view (port `computeStandings()` to SQL).
- **Referee stats become real:** a view over `matches` where `referee_id = user and status='final'`. Retires the fabricated hash logic.

**Badges are projections too.** A server-side **evaluator** reads the same confirmed data and awards badges idempotently:

```sql
-- Called after a result is confirmed / an event is logged, and/or nightly via cron (pg_cron).
-- Reads appearances, goals, clean sheets, cards, games officiated, honours; inserts any
-- newly-qualified badge_awards. Idempotent via unique(badge_key,user_id,team_id,season_id).
create function evaluate_badges(_user uuid) returns void language plpgsql security definer as $$ ... $$;
```

- Criteria live in `badge_defs.criteria` (jsonb) so most badges are a data row, not code:
  `{metric:'appearances', gte:100}` (Centurion), `{metric:'goals_season', rank:1}` (Golden Boot),
  `{metric:'matches_clean', streak:5}` (Clean Record 5), `{metric:'games_officiated', gte:100}` (Century Official).
- Tiered families (Veteran 50/100/150, Goals 25/50/100, Clean Record 5/10/20, Referee grades) share a `family` and differ by `tier` + threshold.
- **Honours** (Champions, Invincibles, Promotion) are `team_id` awards written when a season finalizes.
- The to-do list has a full **earning-rules table** to be authored next (one row per `badge_defs` entry) — see §11. Art is the embroidered-patch set; store images in Supabase Storage and put the URL in `badge_defs.art_url`.

Discipline (deferred): a view summing `yellow`/`red` events per player drives suspensions; eligibility checks `profiles.dob` against `leagues.age_min`.

---

## 7. Notifications

- A Supabase **Edge Function** `send-sms` calls Twilio; invoked by DB changes (trigger via `pg_net`/queue) or by route handlers right after the triggering write. Every send is logged in `notifications`.
- **v1 triggers:** match scheduled / **rescheduled or venue changed**, referee assigned, RSVP reminder (cron, T-48h), claim approved/declined, added to a team, **badge awarded** ("You earned Centurion — 100 games").
- Until A2P 10DLC is approved, `channel='email'` is the fallback; trigger logic is channel-agnostic.

```sql
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  type text not null, payload jsonb, channel text,
  created_at timestamptz default now(), sent_at timestamptz, read_at timestamptz
);
```

---

## 8. Prototype → DB mapping (so the port is faithful)

| Prototype state | Becomes |
|---|---|
| hardcoded `"You"`, `role`, `youRoles` | `auth.uid()` + `role_grants` (derived, never hardcoded) |
| `teamRoles` (managers/captains) | `role_grants` (`team_manager` / `captain`, scope=team) |
| `clubOwners` | `role_grants` (`club_owner`, scope=club) |
| `leagueManagers` | `role_grants` (`league_manager`, scope=league) |
| `deputies` + `ASSOC_RIGHTS` (incl. `manageVenues`) | `role_grants` (`deputy`) + `rights` jsonb |
| `claims` | `claims` table + `approve_claim()` RPC |
| `fixturesByDiv`, scores | `matches` |
| `goalsStore`, `cards` | `match_events` |
| `assignments` + `gameRefs` | `referee_assignments` (unified) + `matches.referee_id` |
| `VENUES`, `venues`, `gameVenues` | `venues` + `matches.venue_id` (per-game assignment) |
| `rsvp` / `invited` | `rsvps` |
| `teamChat` | `messages` |
| `teamPay` | `dues` |
| `freeAgent` | `free_agents` |
| `following` | `follows` |
| `profile` | `profiles` |
| `clubMeta`, `extraPlayers` | `clubs`, `team_players` |
| badges + `refStats` (fabricated/hash) | `badge_defs` (catalog + art) + `badge_awards` (computed by `evaluate_badges`) |
| `DIVISIONS`, `CLUBS`, `ROSTERS`, venue seeds | `seed.sql` (real Friday Over 40 data) |

---

## 9. Port order (milestones)

1. **Foundation + tenancy** — path-based association resolution (`app/[assoc]` dynamic segment, slug→association), single-domain magic-link auth (Site URL `lovesoccer.app`, redirect allowlist `lovesoccer.app/**`), a minimal `lovesoccer.app/` homepage placeholder, `profiles` trigger + `association_members`, `is_member_of` RLS helper, typed Supabase helpers, base layout + per-association branding. No features.
2. **Vertical slice (the thesis test)** — one league, one fixture (with a venue), a player RSVP that persists, visible to a manager on a second login, with one SMS/email firing. *Nothing else until this round-trips.* **Auth/identity work in this milestone follows `IDENTITY.md` (one door, progressive profile, default-association landing).**
3. **Public projections** — Table, Fixtures, Team page, Club page, and the **match page with venue + Directions** (read-only; map directly to existing components).
4. **Match center + live ref console** — `match_events` writes; result submit/confirm/dispute.
5. **Claims + association console** — file claim → approve via RPC → role granted; competing-claim auto-decline.
6. **Venues & organizer console** — venue CRUD + per-game venue assignment (`matches.venue_id`), gated by `manageVenues` / league-manager.
7. **Deputies** — rights gating in UI mirrors `deputy_can()` in policies/RPCs.
8. **Team management** — roster, captains (manager-appointed), chat, free agents, and **dues/payments Phase 1** (the obligations + payments ledger, both payment models, external-method tracking — see `PAYMENTS.md`; supersedes the minimal `dues` table).
9. **Referees** — computed profile/stats, league pool, assignment offers (accept/decline).
10. **Notifications** — Twilio once events exist to trigger them; phone/OTP auth swap.
11. **Badges (computed)** — `badge_defs` catalog + art, the `evaluate_badges` evaluator, award triggers, badge-awarded notification. Depends on appearances/events (4, 9) and the earning-rules table (§11 to-do).
12. **"Real league" backlog** — scheduling realism (venue/availability/blackouts/reschedule/forfeit), discipline & suspensions, age eligibility enforcement, seasons & archive, search/pagination at scale.
13. **Integrated payments (Phase 2)** — Stripe Connect (Standard, direct charges to the association's account; PayPal/Venmo as wallet buttons in Checkout). Gated per `PAYMENTS.md` §7: only when an association commits to online payment and Stripe onboarding. LoveSoccer never holds funds.

---

## 10. Seed data

Port the real **Friday Over 40** data into `supabase/seed.sql`: one association ("Crescent City Soccer"), season "Spring 2026", the 8 real teams, Friedman FC's club + 22-name roster, the **venues** (Green Field, Pan American Stadium, etc. with addresses/coords), and fixtures rounds 1–7 as `final/confirmed` (8–10 `scheduled`), each with a `venue_id`. Seed `badge_defs` (keys, names, descriptions, criteria, `art_url`) once the patch art exists. Keep the Sunday Over 30 example league flagged as demo.

---

## 11. Open decisions & to-do

- **TO-DO — badge earning rules:** author one row per badge (key, name, description, `criteria` jsonb, tier/family, scope, art URL) mapping to `match_events`/appearances/results. This is the piece that makes badges real, not ornamental. Decide award timing: lifetime vs per-season, and re-evaluation on event edits.
- **TO-DO — badge art pipeline:** the embroidered-patch set (1970s/80s style). Generate, upload to Supabase Storage, set `badge_defs.art_url`. Decide the "retro stripe" rule (reserve full stripe for honours/NOLA badges so it signals significance).
- **Competing claims:** approving one claim for a scope should auto-decline others. Stubbed in `approve_claim()`.
- **Score truth:** cache `home_score/away_score` on `matches` *and* keep `match_events`. Confirmed score is authoritative; recompute the cache on event change while `result_status != 'confirmed'`.
- **Eligibility enforcement point:** age (`leagues.age_min` vs `profiles.dob`) and suspensions should block at *roster add* and/or *event log* — decide which. Players may resist providing `dob`.
- **Directions vs embedded map:** maps-URL directions ship now (no key). An in-app embedded map needs a tiles provider key (Mapbox/Google) and lat/lng — deferred; the schema already stores coordinates.
- **Public vs association-only reads:** league tables, venues, and badges are public here. Confirm before shipping public `select` policies.
- **Tenancy:** single association now; `association_id` everywhere so multi-tenant is additive.
- **Twilio A2P 10DLC** lead time is the critical-path external dependency — register before it blocks milestone 10.
- **Realtime scope:** use Supabase Realtime selectively (RSVP counts, live match events), not on everything.
- **Association onboarding:** self-serve vs invite-only; slug validation + reserved list; who becomes the first `association_manager`.
- **Custom domains per association** (Vercel domains API) — deferred; `associations.custom_domain` reserved.
- **Badge catalog scope:** global default catalog vs per-association custom badges/art (`badge_defs.association_id` null = global).
- **Billing/plans:** the association is the billing unit; pick a model (free + paid tiers) before onboarding strangers.
- **Account hub & switcher:** a `/account` area for multi-association users; in-app association switcher.
- **Branding per tenant:** logo/colors in `associations.branding`; decide how far theming goes (accent only vs full).

---

## 12. Starting in Claude Code

Save this file at the repo root next to `reference/CrescentCityLeague.jsx`, then open Claude Code in the repo and prompt:

> Read `reference/CrescentCityLeague.jsx` (complete UX prototype, session-only state) and `MIGRATION.md`. **Don't write feature code yet.** Propose the Postgres schema + RLS policies (event-sourced; standings/badges are projections) and the auth approach (email magic-link now, phone/OTP later), and show it back to me for review. After I approve, build only milestone 2: email login, one league with one fixture and a venue, a player RSVP that persists, visible to a manager on a second login, with one SMS/email firing. Nothing else until that round-trips.

Review that schema/policy proposal as carefully as the code — the policies are the security model.
