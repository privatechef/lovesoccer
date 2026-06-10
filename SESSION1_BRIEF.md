# Crescent City Soccer — Claude Code Session 1: the backend slice

> Companion to `MIGRATION.md` (the full v3 spec). This is **one session's worth** of it: the
> first vertical slice that makes *two phones show the same data*. When this brief and
> `MIGRATION.md` disagree on scope, this brief wins **for today**; `MIGRATION.md` wins on naming,
> schema shape, and long-term direction.

---

## 0. The one goal

By end of session: a **deployed live URL** where the **standings table reads from a real database**, and a **referee can log a result that persists and moves the table**. That single round-trip is the line between "slideshow" and "product" — and it's the thing you're selling Peejay.

Everything else is stretch.

---

## 1. Scope — and what NOT to build

**Build:** one association (CCS), real auth, the schema slice in §4, seeded CCS data, the standings **read** path, and the score-entry **write** path.

**Explicitly do NOT build today** (these are real later milestones, not omissions):

- ❌ Subdomains, custom domains, wildcard DNS, the full marketing homepage, the association directory, tenant switcher, account hub. *Tenancy is **path-based**: the platform is **LoveSoccer** (`lovesoccer.app`) and CCS lives at `lovesoccer.app/css` (slug = the league's own abbreviation). Keep `association_id` on every table and seed the one CCS association so tenancy is already real. Ship a **minimal** placeholder homepage at `/` plus the CCS app under `/css`; the rest is later.*
- ❌ Notifications / Twilio / SMS.
- ❌ Payments or dues custody (Stripe etc.). Money stays in Venmo/cash; we only *track* later.
- ❌ Badges, the league builder, claims/deputies, free-agent market.
- ❌ Any UI redesign. **Reuse the prototype's components and design system verbatim.**

This is the multi-tenant schema executed for **one association (CCS), addressed by path** at `lovesoccer.app/css`. That's deliberate.

---

## 2. Before you sit down (15 min, do this first)

**Accounts (all free to start):** GitHub repo, Supabase project, Vercel project. Have the Supabase **project URL**, **anon key**, and **service-role key** to hand, and the `supabase` CLI installed (`npm i -g supabase`).

**Put these in the repo so Claude Code can read them:**
- `reference/CrescentCityLeague.jsx` ← the prototype: the **design source (see §3a)** and the data-shape source of truth.
- `MIGRATION.md` and this `SESSION1_BRIEF.md` at the repo root.

**Bring real data if you have it** (otherwise we seed illustrative rows, flagged): the real Friday Over 40 fields; the Wednesday venue; full **Thursday + Wednesday schedules with scores**; team colors; Friedman FC's real contact email/phone. Real results let the seeded standings be *true* instead of demo.

---

## 3. Stack & repo layout

Locked in `MIGRATION.md §2`: **Next.js (App Router)** on Vercel, **Supabase** (Postgres + Auth + RLS), `@supabase/ssr`, migrations via the **`supabase` CLI** committed to git.

```
/app                          # Next.js App Router
  /page.tsx                   # lovesoccer.app/ — minimal homepage (warm register, §3c)
  /[assoc]/page.tsx           # association home (CCS = /css)
  /[assoc]/table              # standings — first live READ
  /[assoc]/ref/match/[id]     # live ref console — the WRITE
/lib/supabase             # server + browser clients (@supabase/ssr)
/reference                # CrescentCityLeague.jsx (read-only design source)
/supabase/migrations      # 0001_schema.sql, 0002_seed.sql  (versioned)
MIGRATION.md  SESSION1_BRIEF.md
```

Reads → **server components**. Writes → **server actions / route handlers** (keys stay server-side). Never expose the service-role key to the browser; never commit any key (use Vercel + Supabase env vars).

---

## 3a. Design system — reproduce *exactly*

The prototype's look is the product's identity: a **monospace "data-terminal" aesthetic** — JetBrains Mono everywhere, a near-black/paper-white base, one red accent, 1px hairlines, inverted black hero panels, and color used **only as meaning, never decoration**. Port this verbatim. The pattern is: **layout via Tailwind utility classes** (`flex`, `items-center`, `justify-between`, `w-full`, `mx-auto`, `gap-*`), **all visual styling via inline styles using the `C`/`F` tokens**, and **interaction/animation via the `ccs-*` classes**. Do **not** introduce a component library, a second font, or a new palette.

**Font — JetBrains Mono (weights 400/500/600/700/800).** Prefer `next/font` over the prototype's runtime `<link>` injection:

```ts
// app/layout.tsx
import { JetBrains_Mono } from "next/font/google";
const jb = JetBrains_Mono({ subsets: ["latin"], weight: ["400","500","600","700","800"], display: "swap" });
// put jb.className on <body>; keep the F.* family stack as the inline fontFamily value.
```

**Tokens — drop in `lib/design.ts`, do not alter the values:**

```ts
export const C = {
  ink: "#0A0A0A", inkSoft: "#3F3F46", inkFaint: "#9CA3AF",
  paper: "#FFFFFF", line: "#E4E4E7", lineSoft: "#F4F4F5", cut: "#D4D4D8",
  gray: "#D4D4D8", accent: "#E5341F",
  // semantic — meaning only, never decoration
  win: "#15803D", draw: "#B45309", loss: "#E5341F", info: "#1D4ED8",
  ink2: "#18181B",
} as const;
export const AMBER = "#B45309"; // yellow-card chip
export const F = {
  display: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  body:    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;
```

**Global CSS — paste into `app/globals.css` verbatim** (interpolations resolved to literal hex):

```css
@keyframes ccsUp { from { opacity:0; transform: translateY(5px) } to { opacity:1; transform:none } }
.ccs-up { animation: ccsUp .42s cubic-bezier(.2,.7,.3,1) both }
.ccs-row:hover { background:#FBFAF8 !important }
.ccs-tap { transition: opacity .15s ease, color .15s ease, border-color .15s ease, background .15s ease }
.ccs-tap:active { opacity:.6 }
.ccs-clubcard { transition: border-color .16s ease, box-shadow .22s ease, transform .16s ease }
.ccs-clubcard:hover { border-color:#D4D4D8 !important; box-shadow:0 10px 26px rgba(0,0,0,.08); transform:translateY(-1px) }
.ccs-clubcard:active { transform:translateY(0) scale(.996) }
.ccs-clubcard:hover .ccs-clubarrow { background:#0A0A0A; border-color:#0A0A0A }
.ccs-clubcard:hover .ccs-clubarrow svg { color:#fff !important }
.ccs-score:hover { color:#E5341F !important }
.ccs-time:hover  { color:#E5341F !important }
input.ccs-num::-webkit-outer-spin-button, input.ccs-num::-webkit-inner-spin-button { -webkit-appearance:none; margin:0 }
.ccs-in { font-size:16px !important; -webkit-appearance:none; appearance:none; transition:border-color .15s ease }
.ccs-in:focus { border-color:#0A0A0A !important }
.ccs-seg { transition:background .15s ease, color .15s ease, border-color .15s ease }
@media (prefers-reduced-motion: reduce){ .ccs-up{ animation:none } }
```

**App shell — every page lives inside this** (the centered 600px column + masthead + hairline):

```tsx
<div style={{ minHeight: "100vh", fontFamily: F.body, color: C.ink, background: C.paper }}>
  <div className="mx-auto" style={{ maxWidth: 600, padding: "40px 22px 56px" }}>
    <div className="flex items-center" style={{ gap: 9 }}>
      <span style={{ fontSize: 15, color: C.accent, lineHeight: 1 }}>⚜</span>
      <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 13.5, letterSpacing: 1.5,
        textTransform: "uppercase", color: C.ink }}>Crescent City Soccer</span>
      <span style={{ marginLeft: "auto", fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
        textTransform: "uppercase" }}>Spring 2026</span>
    </div>
    <div style={{ height: 1, background: C.line, margin: "16px 0 14px" }} />
    {/* screen */}
  </div>
</div>
```

**Signature patterns to preserve** (these are the "tells" that make it look like the prototype):

- **600px centered column**, paper-white background, ink text, `40px 22px 56px` padding.
- **Masthead:** red `⚜` fleur-de-lis + uppercase mono wordmark + right-aligned season, over a 1px `C.line` hairline.
- **Numbers are always** `fontVariantNumeric: "tabular-nums"`, `F.display`, weight 800 (scores, standings, clock, stats).
- **Inverted black hero panels** (`background: C.ink`, white text, radius 16–20) with a **4px red accent bar** on the left for identity headers (player/referee). White-on-black is the signature emphasis device.
- **Referee hero stripe:** `repeating-linear-gradient(90deg,#FAFAFA 0 9px,#1C1C1C 9px 18px)` — the checkered referee motif.
- **Hairlines & soft fills:** dividers `C.line`; row separators `C.lineSoft`; quiet card fills `#FAFAF7`.
- **Buttons:** primary = solid `C.ink` on white text; secondary = white with `1px solid C.line`; both use `.ccs-tap` for press feedback. Radius 9–14.
- **Tabs:** underline bar, active = `C.ink` text + 2px ink bottom-border, inactive = `C.inkFaint`.
- **Bottom sheets:** white, top radius 22, a centered grabber bar, keyboard-aware.
- **Color = meaning only:** `win` green, `draw`/`AMBER` amber, `loss`/`accent` red, `info` blue. Red also marks **"you"** and identity accents. Never use these as decoration.

When porting any screen, copy its JSX out of `reference/CrescentCityLeague.jsx` and keep the inline styles and `ccs-*` classes intact — only swap the data source.

### 3b. The quality bar — this must feel *luxury*

> **North star: this is a precision instrument, not a CRUD app.** It should feel like premium hardware — restrained, exact, and quietly expensive. When in doubt, remove, align, and slow down — never add.

Hold every screen to this bar:

- **Restraint over decoration.** One typeface, one accent (the red), deep ink, paper white. No gradients (except the referee stripe), no shadows beyond the defined card lift, no extra colors, no emoji, no clip-art. Empty space is a feature.
- **Precision.** Pixel-aligned. Numbers are always tabular and right-aligned so columns line up perfectly. Consistent radii (9–14 controls, 16–20 panels), consistent 1px hairlines, consistent spacing rhythm. Nothing approximate.
- **Tactility.** Every interactive element responds (`.ccs-tap` press, `.ccs-up` entrance). Transitions are quick and soft (.15–.22s, the defined easing). It should feel responsive under the thumb, never janky.
- **Calm hierarchy.** One clear primary action per screen (solid ink). Everything else recedes (outline / faint). The eye should never have to fight.
- **Typographic care.** Generous letter-spacing on the small uppercase eyebrows, tight leading on display numerals, no orphaned labels, no text clipping — truncate gracefully with ellipsis.
- **Considered detail.** The masthead fleur, the checkered referee stripe, the inverted hero panels — these are the jewelry. Keep them crisp; never let them get noisy.

If a screen looks like a generic admin dashboard, it has failed this bar. The reference for the *feel* is high-end Japanese/Apple-grade product design: meticulous, confident, and spare.

---

### 3c. Two surfaces — don't build the homepage in the terminal style

LoveSoccer has two faces, and they are **not** the same design:

- **`lovesoccer.app/` (homepage):** warm, human, emotional — what LoveSoccer is, "find your association," a short manifesto, a CTA. Photography/space/feeling. This session ships only a **minimal placeholder** here (one screen, on-brand, not the full marketing site). Do **not** apply the §3a data-terminal look to it.
- **`lovesoccer.app/<slug>` (the association app, e.g. `/css`):** the precise §3a/§3b data-terminal, wearing that association's branding (CCS = red fleur + its colors via `associations.branding`).

The homepage romances; the app performs. Same brand, two registers. Everything in §3a/§3b applies to the **app** surfaces.

---

## 4. The schema to ship today (`0001_schema.sql`)

This is the **subset** of `MIGRATION.md §4` needed for the slice, with names matched exactly. Standings read from `matches.home_score/away_score` on `status='final'` (the "official projection cache"); `match_events` is the granular log written during a game. Run the `profiles` table + `handle_new_user` trigger from `MIGRATION.md §3` first (unchanged), then:

```sql
-- ── structure ───────────────────────────────────────────────
create table associations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, name text not null,
  branding jsonb not null default '{}', created_at timestamptz default now()
);
create table association_members (
  association_id uuid not null references associations on delete cascade,
  user_id uuid not null references profiles,
  status text not null default 'active', primary key (association_id, user_id)
);
create table seasons (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, is_current boolean not null default false
);
create table leagues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  season_id uuid references seasons,
  name text not null, slug text not null, age_min int
);
create table venues (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  name text not null, address text, note text, lat double precision, lng double precision
);
create table teams (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues on delete cascade,
  name text not null, crest_url text
);
create table team_players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid references profiles, display_name text not null,
  unique (team_id, user_id)
);
create table matches (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references leagues on delete cascade,
  home_team_id uuid not null references teams,
  away_team_id uuid not null references teams,
  kickoff_at timestamptz, venue_id uuid references venues, matchweek int,
  status text not null default 'scheduled'
    check (status in ('scheduled','live','final','postponed')),
  referee_id uuid references profiles,
  home_score int, away_score int
);
create table match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  type text not null check (type in ('goal','yellow','red')),
  team_id uuid references teams, player_id uuid references profiles,
  player_name text, minute int,
  created_by uuid references profiles, created_at timestamptz default now()
);
create table referee_assignments (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null default 'offered' check (status in ('offered','accepted','declined')),
  unique (match_id, user_id)
);
create table rsvps (
  match_id uuid not null references matches on delete cascade,
  user_id uuid not null references profiles,
  status text not null check (status in ('in','out','maybe')),
  updated_at timestamptz default now(), primary key (match_id, user_id)
);
create table role_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  role text not null check (role in
    ('association_manager','league_manager','team_manager','captain','referee','player')),
  scope_type text not null check (scope_type in ('association','league','team')),
  scope_id uuid not null,
  unique (user_id, role, scope_type, scope_id)
);

-- ── permission helpers (SECURITY DEFINER, fixed search_path) ──
create or replace function public.has_grant(_role text, _stype text, _sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from role_grants g
    where g.user_id = auth.uid() and g.role=_role and g.scope_type=_stype and g.scope_id=_sid);
$$;

create or replace function public.can_manage_league(_league uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select has_grant('league_manager','league',_league)
    or exists (select 1 from leagues l join role_grants g
      on g.scope_type='association' and g.scope_id=l.association_id
      where l.id=_league and g.user_id=auth.uid() and g.role='association_manager');
$$;

create or replace function public.is_match_referee(_match uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from matches m where m.id=_match and m.referee_id=auth.uid())
      or exists (select 1 from referee_assignments a
        where a.match_id=_match and a.user_id=auth.uid() and a.status='accepted');
$$;

-- ── standings view (projection over final matches) ───────────
create or replace view v_standings
with (security_invoker = on) as
with r as (
  select league_id, home_team_id team_id, home_score gf, away_score ga,
    case when home_score>away_score then 3 when home_score=away_score then 1 else 0 end pts,
    (home_score>away_score)::int w,(home_score=away_score)::int d,(home_score<away_score)::int l
  from matches where status='final' and home_score is not null and away_score is not null
  union all
  select league_id, away_team_id, away_score, home_score,
    case when away_score>home_score then 3 when away_score=home_score then 1 else 0 end,
    (away_score>home_score)::int,(away_score=home_score)::int,(away_score<home_score)::int
  from matches where status='final' and home_score is not null and away_score is not null
)
select t.league_id, t.id team_id, t.name,
  count(r.*) played, coalesce(sum(r.w),0) won, coalesce(sum(r.d),0) drawn,
  coalesce(sum(r.l),0) lost, coalesce(sum(r.gf),0) gf, coalesce(sum(r.ga),0) ga,
  coalesce(sum(r.gf-r.ga),0) gd, coalesce(sum(r.pts),0) pts
from teams t left join r on r.team_id=t.id
group by t.league_id, t.id, t.name
order by pts desc, gd desc, gf desc, t.name;

-- ── RLS: public read for league content; writes are role-gated ──
alter table associations enable row level security;
alter table seasons enable row level security;
alter table leagues enable row level security;
alter table venues enable row level security;
alter table teams enable row level security;
alter table team_players enable row level security;
alter table matches enable row level security;
alter table match_events enable row level security;
alter table referee_assignments enable row level security;
alter table rsvps enable row level security;
alter table role_grants enable row level security;
alter table association_members enable row level security;

-- public (anon + authed) READ on league content
create policy pub_read on associations for select using (true);
create policy pub_read on seasons       for select using (true);
create policy pub_read on leagues       for select using (true);
create policy pub_read on venues        for select using (true);
create policy pub_read on teams         for select using (true);
create policy pub_read on team_players  for select using (true);
create policy pub_read on matches       for select using (true);
create policy pub_read on match_events  for select using (true);
create policy pub_read on role_grants   for select using (true);
create policy pub_read on referee_assignments for select using (true);

-- referee/manager may write the granular log
create policy ev_write on match_events for all
  using (is_match_referee(match_id)
         or can_manage_league((select league_id from matches m where m.id=match_id)))
  with check (is_match_referee(match_id)
         or can_manage_league((select league_id from matches m where m.id=match_id)));

-- referee/manager may finalize the match (score + status)
create policy match_write on matches for update
  using (is_match_referee(id) or can_manage_league(league_id))
  with check (is_match_referee(id) or can_manage_league(league_id));

-- a referee manages their own assignment (pick up / accept / decline)
create policy ra_self on referee_assignments for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- a player sets their own availability
create policy rsvp_self on rsvps for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rsvp_read on rsvps for select using (true);
```

> If a `create policy` errors on re-run, it's because a policy of that name exists — Claude Code
> should `drop policy if exists` first or use distinct names per table. Keep it all in **one
> migration**, applied with `supabase db push` (or `supabase migration up`).

---

## 5. Seed plan (`0002_seed.sql`)

1. One `associations` row: `slug='css'`, `name='Crescent City Soccer'`. (Slug = the league's own abbreviation — CCS → `css`; a future Monterey Peninsula Soccer League → `mpsl`. It becomes the URL path: `lovesoccer.app/css`.)
2. One `seasons` row: `Spring 2026`, `is_current=true`.
3. Three `leagues`: Friday Over 40 (`age_min=40`), Thursday Coed Over 30, Wednesday Competitive III — copy team lists from the prototype's `DIVISIONS`.
4. `teams` per league (the real names already in the prototype).
5. Four `venues` (the real CCS fields already in the prototype's `VENUES`).
6. `matches`:
   - If you brought **real results**, seed them as `status='final'` with the real scores → the standings view shows the true table.
   - If not, seed **a handful of `final` matches with illustrative scores for one league** so `v_standings` returns non-zero rows — **flag these as demo** in a SQL comment. The rest stay `status='scheduled'`. Real results then flow in through the write path (that's the actual product loop).

Seed structural data only — **roles get granted after you log in** (next section), because they key off your real `auth.uid()`.

---

## 6. Grant yourself roles (run once, after first magic-link login)

```sql
-- replace with your profile id (= auth user id), and the CCS / league / team ids
insert into association_members (association_id, user_id) values ('<css_id>','<your_uid>');
insert into role_grants (user_id, role, scope_type, scope_id) values
  ('<your_uid>','association_manager','association','<css_id>'),
  ('<your_uid>','referee','association','<css_id>'),
  ('<your_uid>','team_manager','team','<friedman_team_id>');
```

---

## 7. Ordered task list (paste each to Claude Code; don't move on until the check passes)

**T1 — Scaffold + deploy empty.**
> "Create a Next.js App Router + TypeScript + Tailwind app, push to GitHub, and deploy to Vercel. Add a minimal `/` homepage (warm register per §3c — NOT the data-terminal) and a `/[assoc]` dynamic route that resolves the association by slug. I want a live URL where `/` shows the homepage and `/css` resolves to the CCS association."
✅ A public Vercel URL loads.

**T2 — Supabase wired.**
> "Add `@supabase/ssr`. Create server and browser Supabase clients in `/lib/supabase`. Read URL/anon key from env. Add the env vars to Vercel."
✅ A server component can call Supabase without crashing.

**T3 — Schema migration.**
> "Create `supabase/migrations/0001_schema.sql` with the SQL from SESSION1_BRIEF.md §4 (profiles + trigger from MIGRATION.md §3 first). Apply it with the supabase CLI. Confirm all tables, the three helper functions, `v_standings`, and RLS exist."
✅ Tables visible in Supabase; `select * from v_standings` runs (empty is fine).

**T4 — Seed.**
> "Create `0002_seed.sql` per SESSION1_BRIEF.md §5, reading real names from `reference/CrescentCityLeague.jsx` (DIVISIONS, VENUES). Seed one league's matches as final with demo scores and flag them. Apply it."
✅ `select * from v_standings` returns ranked rows for the seeded league.

**T5 — Live standings read (THE milestone).**
> "Build `/app/[assoc]/table` (CCS resolves from slug `css`), scoping `v_standings` to that association's leagues. Port the prototype's Table screen from `reference/CrescentCityLeague.jsx` using the exact tokens/CSS in §3a, but source rows from `v_standings` via a server component (filterable by league). Don't redesign — reuse the inline styles and ccs-* classes verbatim."
✅ The deployed URL shows the standings table from the database, readable while logged out.

**T6 — Auth + profile.**
> "Add Supabase email magic-link auth with `@supabase/ssr`. On first login the `handle_new_user` trigger creates the profile. Add a minimal signed-in indicator."
✅ You can log in via emailed link; a `profiles` row exists. Run §6 to grant yourself roles.

**T7 — Score-entry write (THE second milestone).**
> "Build `/app/[assoc]/ref/match/[id]` by porting the prototype's LiveRefView (exact design per §3a). As a logged-in referee/manager, logging a goal inserts a `match_events` row; 'Finish & save' sets `matches.home_score/away_score` and `status='final'` via a server action. RLS must block users without the role."
✅ Log a result on a scheduled match → it persists → `/table` reflects it after refresh. ✅ A logged-out user gets blocked by RLS (verify the policy actually denies, don't just hide the button).

**T8 — Redeploy & verify end-to-end on the live URL.**
✅ Read path + write path both work in production, not just locally.

---

## 8. Definition of done (today)

Live URL with a minimal `lovesoccer.app/` homepage and the CCS app under `/css` · real Postgres schema with RLS · CCS leagues/teams/venues seeded · standings reading from the DB · one referee write that persists and moves the table. If you hit only **T1–T5**, the session was still a win — the read path is the hard part.

---

## 9. Stretch (only if T1–T8 land early)

- Fixtures list (`/fixtures`) reading `matches`.
- Who's In: `rsvps` upsert (you can set your own availability; it persists).
- Referee overview pick-up: insert/accept a `referee_assignments` row.

---

## 10. Guardrails — paste this block to Claude Code at the start

> Constraints for this session:
> 1. **One association (CCS), path-based** at `lovesoccer.app/css` via an `app/[assoc]` segment. Keep `association_id` and seed the one association, but do NOT build subdomains, custom domains, wildcard DNS, the full marketing site, the association directory, tenant switching, account hub, notifications, payments, or badges. A minimal `/` homepage placeholder (warm register, §3c) is in scope; nothing more.
> 2. **Reproduce the exact design system in §3a** — JetBrains Mono, the `C`/`F` tokens, the `ccs-*` global CSS, the 600px shell, inverted black hero panels, color-as-meaning-only. Port screens from `reference/CrescentCityLeague.jsx` by keeping the inline styles + ccs-* classes and only swapping the data source. No new fonts, palettes, or component libraries; no restyling.
> 3. **Events are the log; `matches.home_score/away_score` on `status='final'` is the official result. Standings read from `v_standings`.** Never hand-edit standings.
> 4. **Permissions live in RLS**, enforced in the database — not just hidden buttons. Verify denials.
> 5. **All schema changes are CLI migrations committed to git.** Never commit secrets; service-role key stays server-side only.
> 6. Reads = server components; writes = server actions / route handlers.
> 7. Ship the vertical slice (T1–T8) before anything else. A round-trip beats more screens.

---

## 11. Build-safety rules — no broken builds

Non-negotiable engineering gates so the loop never ships a broken state:

1. **Pin the runtime.** Node 20 LTS. Add `"engines": { "node": "20.x" }` and an `.nvmrc`. Don't upgrade major versions mid-session.
2. **Use current libraries only.** `@supabase/ssr` + `@supabase/supabase-js` (NOT the deprecated `auth-helpers`). Next.js App Router (latest stable), Tailwind, TypeScript.
3. **The build gate — run after every change, fix before moving on:**
   ```bash
   npx tsc --noEmit && npm run build
   ```
   A task is not "done" until this passes clean. No `any`-casting away real type errors; no `// @ts-ignore` to get past them.
4. **Client vs server discipline.** Reads in server components. Any component using hooks/state/events starts with `"use client"`. The **service-role key is server-only** — never imported into a client component or a `NEXT_PUBLIC_` var.
5. **Env hygiene.** `.env.local` is git-ignored; set the same vars in Vercel. Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`. A missing var must fail loudly, not silently.
6. **Idempotent SQL.** Add `create extension if not exists pgcrypto;` at the top (for `gen_random_uuid()`). `drop policy if exists` before each `create policy`. Migrations are append-only; to re-apply cleanly, reset the dev DB rather than half-editing.
7. **Migrations only via the CLI**, committed to git. Never mutate the schema by hand in the dashboard.
8. **Verify RLS actually denies.** For every write path, confirm an unauthorized/anon session is rejected by the policy — not merely by a hidden button. A passing "happy path" is not proof.
9. **Commit per task** with a clear message (`feat(table): standings from v_standings`). Working tree clean between tasks so any step is revertable.
10. **No scope creep.** If it isn't in §1/§7/§9, don't build it. Smaller and working beats bigger and broken.

---

## 12. Autonomous build loop — run the whole brief with one command

This brief is written to be executed by Claude Code as a self-checking loop. Paste the block below **once**; it will work through T1→T8 in order, gating each on its acceptance check and the §11 build gate, committing as it goes, and stopping only when done or genuinely blocked.

> **LOOP COMMAND — paste to Claude Code:**
>
> "Read `SESSION1_BRIEF.md` in full now — especially §3a (exact design), §3b (luxury bar), §4 (schema), §10 (guardrails), and §11 (build-safety). Then build the vertical slice autonomously as a loop:
>
> For each task **T1 through T8** in §7, in order:
> 1. Implement the **minimum** to satisfy it, obeying §3a/§3b design and §10 scope.
> 2. Run the build gate: `npx tsc --noEmit && npm run build`. If it fails, fix and re-run — up to 3 attempts. Still failing → **stop and report**.
> 3. Run the task's **acceptance check** from §7. If it fails, diagnose, fix, retry — up to 3 attempts. Still failing → **stop and report**.
> 4. `git commit` with a clear message. Then continue to the next task.
>
> **Stop and ask me only when** you need something you cannot do yourself — a credential or account action (GitHub/Supabase/Vercel auth, env keys), a real-data decision (§5), or a check that fails after 3 honest attempts. When you stop, output: what's complete, what's blocked, the single exact action you need from me, and how to resume.
>
> **Never:** commit secrets; skip the build gate; mark a task done without its acceptance check passing; redesign or restyle the UI; build anything outside §1/§7/§9; loop more than 3 times on the same failing task without stopping.
>
> Begin with T1 and keep going until T8 passes or you hit a stop condition. Report progress after each task."

**Why the caps and the 3-try limit:** an unbounded agent loop either burns tokens thrashing on one error or quietly drifts out of scope. The per-task build+acceptance gates make "done" objective, and the stop conditions hand control back at exactly the points only you can clear (logins, keys, real data). The loop builds; you unblock.
