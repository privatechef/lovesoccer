# LoveSoccer — Master Brief

> **The single merged spec.** This document merges `MIGRATION.md` (v3, architecture/schema/milestones),
> `IDENTITY.md` (identity & entrance doctrine), and `PAYMENTS.md` (payments doctrine) into one
> source of truth. The three source files remain in the repo for history; when they and this
> document disagree, **MASTER.md wins**. Design-system law (§3a/§3b data-terminal, the luxury
> bar, two registers) lives in `SESSION1_BRIEF.md` and is unchanged by this merge.
>
> Structure: Part 0 = what's already live · I = platform · II = identity & entrance ·
> III = data model & RLS · IV = notifications · V = payments · VI = milestones & backlog.

---

# Part 0 — As built (status 2026-06-11)

Session 1 (the vertical slice) is **live at https://lovesoccer.app**:

- `/` minimal warm homepage · `/css` CCS app shell · `/css/table` standings reading `v_standings` · `/css/ref/match/[id]` referee console writing `match_events` + finalizing scores.
- Schema slice applied (`0001_schema.sql`): profiles+trigger, associations, association_members, seasons, leagues, venues, teams, team_players, matches, match_events, referee_assignments, rsvps, role_grants, the three permission helpers, `v_standings`, RLS (public read, role-gated writes, verified denials).
- Real CCS data seeded (`0002_seed.sql` from `data/ccs-dataset.json`): 3 leagues, 33 teams, 180 matches, standings verified against crescentcitysoccer.com.
- Auth: magic link via custom SMTP (Resend, domain-verified), Site URL `https://lovesoccer.app`, custom token_hash email template, `/auth/confirm` handles both PKCE-code and token_hash forms. Admin user martin@lovesoccer.app holds association_manager + referee (CCS) and team_manager (Friedman FC).
- Domain: `lovesoccer.app` + `www` on Vercel; Spacemail MX untouched; Resend DKIM/SPF on `send.`.
- See `BUILDLOG.md` for decisions/deviations (D1–D12, V1–V4).

**Next up (this build): the milestone-2 entrance layer from Part II** — one door `/login`, landing logic, `profiles.default_association`, `membership_requests` schema, first-login hello.

---

# Part I — Platform & architecture

Platform: **LoveSoccer** (`lovesoccer.app`). Crescent City Soccer (CCS) is the **first association** on it, addressed at `lovesoccer.app/css`.

Source of truth for turning the `reference/CrescentCityLeague.jsx` prototype into a real Next.js + Supabase application. Treat the schema and policies here as a **proposal to refine**, not gospel — but the *decisions* in §2 are locked unless we explicitly revisit them.

## 1. Purpose & guiding principles

The prototype is a complete, opinionated UX spec with **session-only state and a single hardcoded user ("You")**. It proves the experience; it proves nothing about multi-user truth. This migration exists to make **two phones show the same data**, with **real identity** and **server-triggered notifications**.

1. **Permissions live in the database, not the app.** Every "can X do Y" is a Postgres RLS policy. The app may *also* hide buttons, but the DB is the enforcement boundary.
2. **Events are the detail log; confirmed results are the official record.** Standings, stats, **and badges** are *projections*, never hand-edited.
3. **Keep component signatures stable.** Port screens by swapping `useState` seeds for data hooks behind the *same* props. Do not rewrite the UI.
4. **Ship vertical slices.** A slice that round-trips across two real logins beats ten screens that don't persist.

## 2. Architectural decisions (locked)

| Decision | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router)** on Vercel | Server components keep keys server-side; route handlers give webhook endpoints. |
| Backend | **Supabase** (Postgres + Auth + RLS + Realtime) | Auth and data in one system → RLS reads `auth.uid()` with no bridge. |
| Auth (now) | **Email magic link** | Zero external dependency. *(Live, via Resend SMTP.)* |
| Auth (target) | **Phone / SMS OTP** | Matches the audience; same channel as notifications. Switch is config, not rewrite. |
| Notifications | **Twilio SMS** via Supabase Edge Function | Highest-value player feature; A2P 10DLC registration started in parallel. |
| Directions | **Device maps app via a `maps` URL** (no key) | Embedded map later needs a tiles key — deferred. |
| Data client | `@supabase/ssr` (+ `@supabase/supabase-js`) | Current App-Router-correct session handling. |
| Migrations | `supabase` CLI, versioned in `supabase/migrations/` | Reviewable, in git. |
| Tenancy | **Multi-tenant from day one, path-based.** `lovesoccer.app/<slug>`; `association_id` on every tenant-scoped table. | Retrofitting tenancy later is brutal. |
| Identity model | **Global identity, per-tenant membership.** | A referee/player can be in several leagues; per-tenant accounts create duplicate-account hell. |
| Isolation boundary | **RLS via membership** (`is_member_of`), not the URL path. | The path is routing/branding; the DB is the real boundary. |
| Routing | **Next.js dynamic segment** `app/[assoc]`; no wildcard DNS. | Subdomains/custom domains are a later tier. |

## 2a. Multi-tenancy & path-based routing

**Tenant = association, addressed by path.** `lovesoccer.app/<slug>`, slug = the league's own abbreviation (CCS = `/css`, a future Monterey Peninsula Soccer League = `/mpsl`). Paths-first means no wildcard DNS, no per-tenant TLS, no Host-header middleware.

**Identity is global; membership is per-tenant** via `association_members`. "Select your association" is *context selection*, never a separate account.

**The path is routing + branding, not security.** Isolation is enforced by RLS via `is_member_of()` on private data. Public surfaces (standings, fixtures, venues, badges, public team/club pages) are public-read by design.

**Routing (Next.js).** `app/[assoc]/…` carries the slug; resolve slug→association once per request (cache it), reject unknown/reserved slugs. No `Host` parsing.

**Auth.** Single domain → one session cookie. Site URL `https://lovesoccer.app`; redirect allowlist `https://lovesoccer.app/**` (+ `*.vercel.app/**` previews).

**Two surfaces, two design registers:**
- **`lovesoccer.app/`** — warm, human, emotional. NOT the monospace data-terminal.
- **`lovesoccer.app/<slug>`** — the precise §3a data-terminal, themed via `associations.branding`.

**URL scheme:** `/` homepage · `/associations` directory *(later)* · `/<slug>` tenant with shareable public pages (`/css/leagues/friday-over-40`, `/css/teams/friedman-fc`, `/css/match/{id}`) · **reserved slugs:** `www, app, api, auth, admin, login, logout, profile, account, associations, start, assets, static, status, docs, help, blog, mail, staging, dev` · subdomains / custom domains via `associations.custom_domain` (later premium tier).

**Onboarding a new association** (the `/start` flow, later): creator picks a validated slug (`^[a-z0-9-]{2,30}$`, reserved-checked), name, branding; becomes `association_manager`; seed defaults. **Billing unit (later):** the association.

---

# Part II — Identity & entrance (the doctrine)

> Who a user *is* on LoveSoccer, how they get in, and how they join things. Locked by Martin
> (founder, lifelong player, CCS Over-40 top-5, certified German referee). Milestone-2 scope.

## II.1 The principle: player-first, league-second

A LoveSoccer account is a **person**, not a league membership. One human = one account = one profile, across every association, team, pickup game, and role they ever touch.

The founding test case is real: Martin plays in CCS (New Orleans) **and** MPSL (Monterey), plays pickup in both cities, referees, manages a team, and administers an association — **one email, one identity, one trophy case.** Any design that would make him two users, or make him pick a role at a door, is wrong by definition.

- **Identity is global; membership is per-tenant** (`association_members`).
- **Roles are attributes, not identities.** Player, referee, association manager, team manager, team assistant ("soccer moms and dads") are *grants on one account*, freely combinable.
- **Leagues are attachments.** Joining an association is something an account *does*, never something an account *is*.

## II.2 "In the end it's just an email address"

- **Signing up = verifying an email.** Magic link. No password, ever. No required fields.
- A user **exists** the moment the link is clicked. Profile completeness is **zero percent required**.
- There is **no separate signup vs login**. One screen, one field. Unknown email → the link registers; known email → the link signs in. The user never declares which they are.

### Progressive profiling (ask when there's a reason, never before)

| Moment | May ask | Never require |
|---|---|---|
| Account creation | — (email only) | everything else |
| First landing | name, *skippable* ("What should we call you?") | photo, position, dob |
| RSVP to public pickup | nothing (name if still empty) | — |
| **Join an association** | name + dob (age eligibility is a real competition rule — Over-40) | photo, position |
| Join/apply to a team | position, foot (roster usefulness) | — |
| Referee role granted | certification details (e.g. DFB cert) | — |

Each ask appears **at the moment of relevance, inline, once** — no profile-completion nags, no percentage meters, no blocking modals. `dob` is the only field with a hard functional reason beyond name.

## II.3 One door: `lovesoccer.app/login`

Everyone authenticates at the same place — players, referees, association managers, team managers, team assistants, parents, fans. **There are no role-specific entrances.**

```
/login
  → crest · "Welcome back to the game." · [email field] · [Send me a link]
  → "Check your inbox" state (sent confirmation, change-email path)
  → user taps the emailed link
      ├─ first time → one-field hello: "What should we call you?"  [Skip]
      └─ returning  → straight through
  → LANDING (see II.4)
```

- Total friction for a returning user: type email → tap link → **in, under ten seconds**.
- **Design register: warm.** This is an emotional threshold, not a data terminal — navy field, the embroidered crest above a single cream card, one input, one gold pill button, Newsreader italic welcome line. The §3a data-terminal begins *inside* the association app, not at the door.
- Auth mechanics: Supabase magic link, single domain, one session cookie. Site URL `https://lovesoccer.app`; allowlist `https://lovesoccer.app/**`.

## II.4 Landing: "right where they want to be"

`profiles.default_association uuid references associations` — **the user's home context**, chosen in settings (and offered as a one-tap "make this my home" the first time they enter an association). On login:

1. `default_association` set → land at `/{slug}`. Martin's Friday-night case: email → link → **the Over-40 table**, no navigation.
2. Not set, but exactly one membership → land there (and offer to make it home).
3. No memberships → the warm "Where do you play?" screen: **find a league / find pickup / just look around**. (A pickup-only user is a first-class resident, not an error state.)

### Role-aware landing (same door, personally furnished hallway)

Landing surfaces what *this* account's grants make relevant, on one screen — never a role picker: plain player → next match + Who's In · +referee → upcoming assignments / open games strip · +team manager → squad status, unpaid-dues count (post-Part V) · +association manager → admin strip (pending join requests, unscored matches) · team assistant / parent → the team(s) they assist.

## II.5 The join pipeline (association → free agent → team)

Joining is **gated where humans need gates** — the association manager's approval is a real vetting step, and team attachment is two-sided.

```
player ──"Join CCS"──▶ membership_requested ──manager approves──▶ member
                                            └─ declines (reason optional) ─▶ player (may re-request)

member ──opt-in──▶ free_agent (browsable by that association's team managers)

free_agent ──applies to team───▶ team_applied ──manager accepts──▶ rostered
           ◀──manager invites── team_invited ──player accepts───▶ rostered
   (either side may decline; both paths end identically)

rostered / member / free_agent ──leave / season end / removal──▶ prior state (history kept)
```

- **Approval may carry money** (Part V): per-league config can attach a registration obligation to membership approval.
- **Visibility rule:** public surfaces are readable by anyone — they're marketing. *Participation* (RSVP to league matches, roster, internal chat, free-agent browsing) requires membership. **Browse freely, join deliberately.**
- A player can hold any mix simultaneously: rostered in CCS, free agent in MPSL, pickup-only in a third city.

### Schema (additive — nothing existing changes)

```sql
create table membership_requests (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  player_id uuid not null references profiles,
  status text not null default 'pending'
    check (status in ('pending','approved','declined','withdrawn')),
  message text,                         -- optional note to the manager
  decided_by uuid references profiles,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
-- one live pending request per (association, player): partial unique index on status='pending'
-- approval inserts the association_members row (it is not created before)

alter table profiles add column default_association uuid references associations;
```

RLS: a player reads/writes own requests; association managers (and `manageMembers` deputies) read/decide requests for their association; `default_association` is self-managed.

## II.6 What this changes in existing designs

- **`design/lovesoccer-find.html`:** demote league-picking from the auth path. The find page remains as *discovery*; its email step becomes a link to the one door. `/login` is the find page's sign-in state, **promoted to the front door and stripped of the league picker.**
- **Homepage CTAs:** "Find your league" → discovery; "Sign in" → `/login`. Both end at II.4 landing.
- **The association switcher:** a quiet control in the app chrome ("CCS ▾") for multi-assoc users; invisible noise for single-assoc users.
- **Profile page:** one global profile; honours/badges group by association — one soccer life, one trophy case.

## II.7 What we never build

Passwords. Role-specific login pages. Required profile fields at signup. Profile-completion meters, nag modals, or gating features on completeness. Per-association accounts. A role *picker* at login — grants compose; they are never an identity choice.

## II.8 Why this is also the business answer

The pickup funnel only works if a league-less account is first-class. Multi-league players and referees are the **connectors** who carry LoveSoccer between associations — Martin carrying it from CCS to MPSL is the literal expansion strategy. One door + role-aware landing means every marketing surface points to a single URL.

## II.9 Sequencing guardrail

Session 1 built magic-link auth on the single domain — the embryo of this exact flow. This Part is **milestone-2 doctrine**: the entrance polish (II.3 page, II.4 landing logic, `default_association`) lands with milestone 2; the join pipeline (II.5) lands with milestone 2/8 membership work; the find-page revision (II.6) lands with the marketing-site milestone. If a session is tempted to build a league-first door because it's expedient — don't; **the door is the brand.**

---

# Part III — Data model, roles, RLS, events

## 3. Auth & identity (mechanics)

- `auth.users` is Supabase-managed; mirrored into `public.profiles` via the `handle_new_user` trigger. `profiles.id == auth.users.id`; authz always uses `auth.uid()`.
- `dob` lives on `profiles` because **age is a real competition rule** (Over-40). The full entrance doctrine is Part II.

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '', phone text,
  position text, foot text, dob date, country text, avatar_url text,
  created_at timestamptz not null default now()
);
-- + handle_new_user() trigger on auth.users insert (live since 0001_schema.sql)
```

## 4. Data model

Text + `check` constraints for iteration speed; promote to enums once stable. All ids `uuid default gen_random_uuid()`, timestamps `timestamptz default now()`. *(The Session-1 subset is live; the full shapes below are the target — additive deltas.)*

### Structure
```sql
create table associations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,              -- 'css' -> lovesoccer.app/css
  name text not null,
  branding jsonb not null default '{}',   -- {logo_url, primary_color, ...}
  custom_domain text unique,              -- optional vanity domain (later)
  status text not null default 'active' check (status in ('active','suspended','setup')),
  created_at timestamptz not null default now()
);

create table association_members (        -- tenant membership boundary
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
  default_venue_id uuid                   -- FK added after venues
);

create table clubs (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, founded int, city text, crest_url text
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues,
  club_id uuid references clubs,          -- null = standalone team
  name text not null, crest_url text
);
```

### Venues (built feature)
A venue is a **place**: name, address, a field/parking note, optional coordinates. Directions open the device maps app. A match references one venue (`matches.venue_id`).

```sql
create table venues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, address text,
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
  venue_id uuid references venues,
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
-- dues: SUPERSEDED by Part V (obligations/payments ledger, milestone 8). Do not build.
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
  rights jsonb,    -- deputy only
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

**Deputy rights catalog** (keys in `role_grants.rights`): `createLeagues, deleteLeagues, approveClaims, manageReferees, manageVenues, inviteLeagueManagers, deleteClubs, deleteTeams` (+ `manageMembers`, `manageDues` from Parts II/V).

### Badges (designed-for; milestone 11)
A badge is a **projection over real data**, awarded by a server-side evaluator, never by hand. The catalog is data-driven.

```sql
create table badge_defs (
  key text primary key,                   -- 'centurion','golden_boot','clean_record_5'
  association_id uuid references associations,  -- null = global catalog
  name text not null, description text,
  family text,                            -- 'appearances','scoring','keeping','spirit','honours','manager','referee','nola'
  tier text,                              -- bronze|silver|gold|onyx
  scope text not null default 'player' check (scope in ('player','team','club')),
  art_url text,                           -- embroidered-patch image
  criteria jsonb not null default '{}',   -- {metric:'appearances', gte:100}
  active boolean not null default true
);

create table badge_awards (
  id uuid primary key default gen_random_uuid(),
  badge_key text not null references badge_defs,
  user_id uuid references profiles,
  team_id uuid references teams,          -- exactly one of user_id/team_id
  season_id uuid references seasons,      -- null = lifetime
  awarded_at timestamptz not null default now(),
  meta jsonb,
  unique (badge_key, user_id, team_id, season_id)
);
```

## 5. The role / permission model + RLS (the crux)

The prototype's 7-tier hierarchy collapses into **one `role_grants` table** read through helper functions:

```sql
create function has_grant(_role text, _scope_type text, _scope_id uuid) returns boolean ...;
create function is_association_manager() returns boolean ...;
create function deputy_can(_right text) returns boolean ...;
create function is_member_of(_assoc uuid) returns boolean language sql stable security definer as $$
  select exists (select 1 from association_members
    where association_id = _assoc and user_id = auth.uid() and status = 'active');
$$;
```

Representative policies (the live Session-1 set follows this shape — see `0001_schema.sql`):

- Public read on league surfaces (tables/fixtures/venues/badges).
- `matches` update: assigned referee, league manager, or association manager.
- `match_events` insert: assigned referee or league manager.
- `venues` write: association manager / `deputy_can('manageVenues')` / league manager.
- `rsvps`: self only. `claims`: anyone authed files; approvers resolve.
- `badge_awards`: **no user write policies** — evaluator/service-role only.

**Tenant isolation.** Private tables (`messages`, dues→Part V, `rsvps`, `claims`, `team_players`, `free_agents`, `referee_assignments`, `membership_requests`) additionally gate by `is_member_of(association_id)` resolved through team/league. The URL path never grants access — membership does.

**Privilege-granting mutations go through `security definer` RPCs**, never raw inserts:

```sql
create function approve_claim(_claim_id uuid) returns void ...;
-- checks is_association_manager() or deputy_can('approveClaims'); inserts role_grants; updates claims.
-- TODO: auto-decline competing pending claims for the same scope.
-- approve_membership_request(...) follows the same pattern (Part II.5): inserts association_members.
```

## 6. Event sourcing, result authority & badges

- A referee (or league manager) logs `match_events` and sets `result_status='submitted'` with `home_score/away_score`.
- The opposing team manager confirms → `result_status='confirmed'`, `status='final'`. Dispute → `'disputed'`, surfaced to the league manager.
- **Standings read only from final/confirmed matches** (the live `v_standings` view).
- **Referee stats become real:** a view over `matches where referee_id = user and status='final'`.
- **Badges are projections too:** `evaluate_badges(_user)` (security definer) reads confirmed data and awards idempotently via the unique constraint; criteria in `badge_defs.criteria` jsonb; tiered families share `family` and differ by `tier`; honours are `team_id` awards on season finalize.
- Discipline (deferred): a view over yellow/red events drives suspensions; eligibility checks `profiles.dob` against `leagues.age_min`.

---

# Part IV — Notifications

- A Supabase **Edge Function** `send-sms` calls Twilio; invoked by DB changes (trigger via `pg_net`/queue) or by route handlers after the triggering write. Every send logged in `notifications`.
- **v1 triggers:** match scheduled / rescheduled / venue changed, referee assigned, RSVP reminder (cron, T-48h), claim approved/declined, added to a team, badge awarded.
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

# Part V — Payments

> Phased: **tracking** (no money moves through us) → **integrated** (Stripe Connect).
> Milestone 8+. Supersedes the minimal `dues` table. **Not** Session-1/2 scope.

## V.1 The two payment models (both first-class)

**Model A — `player_to_league`:** the association charges each player directly. One obligation layer: player → association.

**Model B — `player_to_team`:** the association charges a *team fee*; the manager fronts/collects and settles with the league. Two layers: **team → association** (the invoice the league cares about) and **player → team** (the manager's internal split).

> CCS reality: Friday Over 40 is Model B. Both must coexist within one association — configured per league.

## V.2 Design principle: model obligations, not "payment methods"

Build a **ledger of obligations** — who owes whom, how much, by when — and record **settlements** against them. The *method* (venmo, cash, check, stripe…) is an attribute of a settlement. **Balances are projections over payment events** — never store `amount_outstanding` as a mutable number.

## V.3 Schema (additive)

```sql
create table fee_schedules (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  season_id uuid not null references seasons,
  league_id uuid not null references leagues,
  model text not null check (model in ('player_to_league','player_to_team')),
  team_fee_cents int, player_fee_cents int,
  due_date date, notes text,
  created_at timestamptz not null default now()
);

create table obligations (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  fee_schedule_id uuid references fee_schedules,
  debtor_type text not null check (debtor_type in ('player','team')),
  debtor_player uuid references profiles,
  debtor_team uuid references teams,
  creditor_type text not null check (creditor_type in ('association','team')),
  creditor_team uuid references teams,
  amount_cents int not null check (amount_cents > 0),
  due_date date,
  status text not null default 'open' check (status in ('open','settled','waived','void')),
  note text, created_at timestamptz not null default now(),
  check ( (debtor_type='player') = (debtor_player is not null) ),
  check ( (debtor_type='team')   = (debtor_team   is not null) ),
  check ( (creditor_type='team') = (creditor_team is not null) )
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  obligation_id uuid not null references obligations on delete cascade,
  amount_cents int not null check (amount_cents > 0),
  method text not null check (method in
    ('venmo','paypal','zelle','cashapp','cash','check','other','stripe')),
  external_ref text,
  reported_by uuid references profiles, reported_at timestamptz not null default now(),
  confirmed_by uuid references profiles, confirmed_at timestamptz  -- null = reported, awaiting confirmation
);

create table payment_handles (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  owner_type text not null check (owner_type in ('association','team')),
  owner_team uuid references teams,
  provider text not null check (provider in ('venmo','paypal','zelle','cashapp','other')),
  handle text not null, instructions text,
  check ( (owner_type='team') = (owner_team is not null) )
);

create view v_obligation_balance with (security_invoker) as
select o.id, o.amount_cents,
       coalesce(sum(p.amount_cents) filter (where p.confirmed_at is not null),0) as confirmed_cents,
       coalesce(sum(p.amount_cents) filter (where p.confirmed_at is null),0)     as reported_cents,
       o.amount_cents
         - coalesce(sum(p.amount_cents) filter (where p.confirmed_at is not null),0) as outstanding_cents
from obligations o left join payments p on p.obligation_id = o.id
group by o.id;
```

A trigger (or confirming RPC) flips `obligations.status` to `settled` when confirmed total ≥ amount. **Generation:** activating a `fee_schedule` fans out obligations (Model A → one per rostered player; Model B → one per team, plus optional per-player split if the manager opts in). **RLS:** players read own; managers read/write their team's; association money roles (`manageDues` deputy or association manager) read all and confirm; nothing public; all rows gate on `is_member_of`.

## V.4 Phase 1 — track everything, move nothing (ship this, milestone 8)

LoveSoccer never touches money in Phase 1. Ledger + deep links + nudges.

- **Deep-link "Pay" button** from `payment_handles` (Venmo/PayPal.me/Zelle pre-filled; cash and check first-class).
- **Two-sided settlement:** payer taps **"I paid"** → `confirmed_at = null` (*reported*); creditor taps **confirm** → settled. Reported-vs-confirmed kills the "I sent it!" disputes.
- **Three views:** player ("You owe $85 → Friedman FC · due Mar 1"); manager roster grid (settled ✓ / reported ⏳ / open ·) + one-tap remind + their own team→league obligation; league money view (which teams/players settled, per-method totals, CSV export).
- **Reminders** ride the notification rails. **UI register:** §3a data-terminal; amounts are tabular numerals with explicit direction.
- **Done =** a Model B league runs a season where the manager answers "who hasn't paid?" in one glance and the league answers "which teams are settled?" without a spreadsheet.

## V.5 Phase 2 — integrated payments (Stripe Connect)

- **Stripe Connect, Standard accounts, direct charges** — each association onboards its own Stripe account; charges land directly on it. LoveSoccer never holds funds. Optional platform application fee (1–2%).
- **PayPal/Venmo are buttons inside Stripe Checkout**, not a second platform integration.
- **Scope: only association-creditor legs** (Model A player→league; Model B team→league). The player→manager leg stays on Phase-1 tracking — no volunteer-manager merchant KYC.
- **Mechanics:** "Pay" → Checkout Session on the connected account (`metadata.obligation_id`) → `checkout.session.completed` webhook inserts an auto-confirmed `payments` row (`method='stripe'`). Refunds insert adjustments — never edit history.
- **Fees:** cards ≈ 2.9% + 30¢; ACH ≈ 0.8% capped at $5 — default ACH for team-sized invoices. Per-association absorb vs pass-on setting.
- **Additive:** new method value + webhook + onboarding flow. No schema change.

## V.6 What we never build (payments)

No holding balances / wallets / pooling / escrow (money transmission). No adjudication of external disputes beyond reported/confirmed. No per-manager merchant onboarding. No storing card/bank data — Stripe-hosted surfaces only.

## V.7 Phase gates & monetization

Phase 1 ships at milestone 8. Phase 2 gate: ≥1 association explicitly committed to online payment **and** Stripe onboarding, plus support capacity. The application fee is then the cleanest revenue line.

---

# Part VI — Port mapping, milestones, seed, open items

## 8. Prototype → DB mapping

| Prototype state | Becomes |
|---|---|
| hardcoded `"You"`, `role`, `youRoles` | `auth.uid()` + `role_grants` |
| `teamRoles` / `clubOwners` / `leagueManagers` | `role_grants` (scoped) |
| `deputies` + `ASSOC_RIGHTS` | `role_grants` (`deputy`) + `rights` jsonb |
| `claims` | `claims` + `approve_claim()` RPC |
| `fixturesByDiv`, scores | `matches` |
| `goalsStore`, `cards` | `match_events` |
| `assignments` + `gameRefs` | `referee_assignments` + `matches.referee_id` |
| `VENUES`, `venues`, `gameVenues` | `venues` + `matches.venue_id` |
| `rsvp` / `invited` | `rsvps` · `teamChat` | `messages` |
| `teamPay` | Part V obligations/payments (NOT `dues`) |
| `freeAgent` | `free_agents` · `following` | `follows` |
| `profile` | `profiles` · `clubMeta`, `extraPlayers` | `clubs`, `team_players` |
| badges + `refStats` | `badge_defs` + `badge_awards` (computed) |
| `DIVISIONS`, `CLUBS`, `ROSTERS`, venue seeds | seed migrations (real CCS data — done) |

## 9. Port order (milestones)

1. **Foundation + tenancy** — ✅ **done (Session 1)**, including the standings read and ref-console write that were originally milestones 3/4 slices.
2. **Vertical slice + entrance** — RSVP round-trip across two logins with one notification firing; **auth/identity per Part II** (one door `/login`, progressive profile, `default_association` landing, `membership_requests` schema). *(Entrance layer: being built now — see Part 0.)*
3. **Public projections** — Fixtures, Team page, Club page, match page with venue + Directions.
4. **Match center + live ref console** — result submit/confirm/dispute workflow (console itself is live).
5. **Claims + association console** — file claim → approve via RPC; competing-claim auto-decline.
6. **Venues & organizer console** — venue CRUD + per-game assignment, `manageVenues` gating.
7. **Deputies** — rights gating in UI mirroring `deputy_can()`.
8. **Team management** — roster, captains, chat, free agents, **payments Phase 1 (Part V)**.
9. **Referees** — computed stats, league pool, assignment offers.
10. **Notifications** — Twilio once events exist; phone/OTP auth swap.
11. **Badges (computed)** — catalog + art + `evaluate_badges` + award triggers.
12. **"Real league" backlog** — scheduling realism, discipline/suspensions, age eligibility, seasons & archive, search/pagination.
13. **Integrated payments (Phase 2)** — Stripe Connect per Part V gates.

## 10. Seed data

✅ Done beyond spec: real data for **three** CCS leagues (Friday Over 40, Thursday Coed Over 30, Wednesday Competitive III), 33 teams, 180 matches, four venues with addresses, standings verified against the live CCS site (`data/ccs-dataset.json` + `0002_seed.sql`). Still open: Friedman FC roster (`team_players`), clubs, `badge_defs` once art exists.

## 11. Open decisions & to-do

- **Badge earning rules + art pipeline** (the two badge TO-DOs; embroidered-patch set, retro-stripe rule).
- **Competing claims** auto-decline in `approve_claim()`.
- **Score truth:** cache on `matches` + recompute while `result_status != 'confirmed'`.
- **Eligibility enforcement point:** roster add vs event log; players may resist `dob`.
- **Directions vs embedded map** — maps-URL now; tiles key later.
- **Public vs association-only reads** — confirmed public for tables/venues/badges (live).
- **Twilio A2P 10DLC** — critical-path external dependency for milestone 10.
- **Realtime scope** — selective (RSVP counts, live match events).
- **Association onboarding** — self-serve vs invite-only; `/start` flow.
- **Custom domains per association** (Vercel domains API) — deferred.
- **Billing/plans** — association is the billing unit; decide before onboarding strangers.
- **Account hub & switcher** — `/account` for multi-association users.
- **Branding per tenant** — accent-only vs full theming.
- **Wednesday Competitive III venue** — not published; ask Peejay (BUILDLOG V4).
