# LoveSoccer — Identity & Entrance (IDENTITY.md)

> The doctrine for who a user *is* on LoveSoccer, how they get in, and how they join things.
> Locked by Martin (founder, lifelong player, CCS Over-40 top-5, certified German referee) —
> this reflects how amateur soccer actually works across leagues, cities, and roles.
> Extends `MIGRATION.md` §3 (global profiles) — nothing here contradicts the running schema;
> this specifies the entrance and join layers built on it. Milestone 2+ scope (see §9).

---

## 1. The principle: player-first, league-second

A LoveSoccer account is a **person**, not a league membership. One human = one account = one
profile, across every association, team, pickup game, and role they ever touch.

The founding test case is real: Martin plays in CCS (New Orleans) **and** MPSL (Monterey),
plays pickup in both cities, referees, manages a team, and administers an association —
**one email, one identity, one trophy case.** Any design that would make him two users,
or make him pick a role at a door, is wrong by definition.

Corollaries:

- **Identity is global; membership is per-tenant** (`association_members`) — already locked in `MIGRATION.md` §2a/§3.
- **Roles are attributes, not identities.** Player, referee, association manager, team manager,
  team assistant ("soccer moms and dads") are *grants on one account*, freely combinable.
- **Leagues are attachments.** Joining an association is something an account *does*, never
  something an account *is*.

## 2. "In the end it's just an email address"

Account creation is collapsed to its floor:

- **Signing up = verifying an email.** Magic link. No password, ever. No required fields.
- A user **exists** the moment the link is clicked. Profile completeness is **zero percent
  required**: no name, no position, no league, no photo needed to *be* a user.
- There is **no separate signup vs login**. One screen, one field. Unknown email → the link
  registers; known email → the link signs in. The user never declares which they are.

### Progressive profiling (ask when there's a reason, never before)

| Moment | May ask | Never require |
|---|---|---|
| Account creation | — (email only) | everything else |
| First landing | name, *skippable* ("What should we call you?") | photo, position, dob |
| RSVP to public pickup | nothing (name if still empty) | — |
| **Join an association** | name + dob (age eligibility is a real competition rule — Over-40) | photo, position |
| Join/apply to a team | position, foot (roster usefulness) | — |
| Referee role granted | certification details (e.g. DFB cert) | — |

Rules: each ask appears **at the moment of relevance, inline, once** — no profile-completion
nags, no percentage meters, no blocking modals. `dob` is asked at association join because
eligibility checks read it (`MIGRATION.md` §3); it is the only field with a hard functional
reason beyond name.

## 3. One door: `lovesoccer.app/login`

Everyone authenticates at the same place — players, referees, association managers, team
managers, team assistants, parents, fans. **There are no role-specific entrances.** A person
who is player + referee + manager (the founder) is the proof: separate doors would make his
own account a contradiction.

### The flow, in its entirety

```
/login
  → crest · "Welcome back to the game." · [email field] · [Send me a link]
  → "Check your inbox" state (sent confirmation, change-email path)
  → user taps the emailed link
      ├─ first time → one-field hello: "What should we call you?"  [Skip]
      └─ returning  → straight through
  → LANDING (see §4)
```

- Total friction for a returning user: type email → tap link → **in, under ten seconds**.
- The "check your inbox" and sent states are already designed (see `design/lovesoccer-find.html`);
  the login page is that flow **with the league-selection step removed** — league choice moves
  *after* auth (§4), where it belongs.
- **Design register: warm.** This is an emotional threshold, not a data terminal — navy field,
  the embroidered crest above a single cream card, one input, one gold pill button, Newsreader
  italic welcome line. The §3a data-terminal begins *inside* the association app, not at the door.
- Auth mechanics: Supabase magic link, single domain, one session cookie (`MIGRATION.md` §2a).
  Site URL `https://lovesoccer.app`; allowlist `https://lovesoccer.app/**`.

## 4. Landing: "right where they want to be"

`profiles.default_association uuid references associations` — **the user's home context**,
chosen in settings (and offered as a one-tap "make this my home" the first time they enter an
association). On login:

1. `default_association` set → land at `/{slug}` of that association. Martin's Friday-night
   case: email → link → **the Over-40 table**, no navigation.
2. Not set, but exactly one membership → land there (and offer to make it home).
3. No memberships → the warm "Where do you play?" screen: **find a league / find pickup /
   just look around**. (This is the pickup-acquisition front door — a pickup-only user is a
   first-class resident, not an error state.)

### Role-aware landing (same door, personally furnished hallway)

Landing surfaces what *this* account's grants make relevant, on one screen — never a role picker:

- plain player → next match + Who's In
- +referee → upcoming assignments / open games strip
- +team manager → squad status, unpaid-dues count (post-`PAYMENTS.md`)
- +association manager → admin strip (pending join requests, unscored matches)
- team assistant / parent → the team(s) they assist

The prototype's member HomeView already composes per-role strips; this codifies it as doctrine.

## 5. The join pipeline (association → free agent → team)

Joining is **gated where humans need gates** — the association manager's approval is a real
vetting step (real person? registered? eligible?), and team attachment is two-sided.

```
player ──"Join CCS"──▶ membership_requested ──manager approves──▶ member
                                            └─ declines (reason optional) ─▶ player (may re-request)

member ──opt-in──▶ free_agent (browsable by that association's team managers)

free_agent ──applies to team───▶ team_applied ──manager accepts──▶ rostered
           ◀──manager invites── team_invited ──player accepts───▶ rostered
   (either side may decline; both paths end identically)

rostered / member / free_agent ──leave / season end / removal──▶ prior state (history kept)
```

- **Approval may carry money** (`PAYMENTS.md`): per-league config can attach a registration
  obligation to membership approval ("accepted" often really means "registered *and paid*").
  The hook lives here; the ledger lives there.
- **Visibility rule:** public surfaces (standings, fixtures, public team pages) are readable
  by anyone — they're marketing. *Participation* (RSVP to league matches, roster, internal
  chat, free-agent browsing) requires membership. **Browse freely, join deliberately.**
- A player can hold any mix simultaneously: rostered in CCS, free agent in MPSL, pickup-only
  in a third city. Each association relationship is independent.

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
  created_at timestamptz not null default now(),
  unique (association_id, player_id, status)  -- one live pending per assoc (partial unique in practice)
);
-- approval inserts the association_members row (it is not created before)
-- free_agents (exists in MIGRATION.md §4) gains: status, and the team_applied/team_invited
-- flow reuses it plus team_players with a pending state — additive columns, no new concepts.

alter table profiles add column default_association uuid references associations;
```

RLS sketch: a player reads/writes own requests; association managers (and `manageMembers`
deputies) read/decide requests for their association; `default_association` is self-managed.

## 6. What this changes in existing designs

- **`design/lovesoccer-find.html`:** demote league-picking from the auth path. The find page
  remains as *discovery* ("Where do you play?" / association directory), but its email step
  becomes a link to the one door. `/login` is the find page's sign-in state, **promoted to the
  front door and stripped of the league picker.**
- **Homepage CTAs:** "Find your league" → discovery; "Sign in" → `/login`. Both end at §4 landing.
- **The association switcher:** a quiet control in the app chrome ("CCS ▾") for multi-assoc
  users; invisible noise for single-assoc users. Settings hold the home choice.
- **Profile page:** one global profile; honours/badges group by association (CCS wall beside
  MPSL wall) — one soccer life, one trophy case.

## 7. What we never build

- Passwords. Role-specific login pages. Required profile fields at signup.
- Profile-completion meters, nag modals, or gating features on profile completeness.
- Per-association accounts, or anything that would make one human into two users.
- A role *picker* at login ("I am a… player/manager/referee") — grants compose; they are
  never an identity choice.

## 8. Why this is also the business answer (founder's conviction, evidenced)

- The pickup funnel only works if a league-less account is first-class (§4.3).
- Multi-league players and referees are the **connectors** who carry LoveSoccer between
  associations — Martin carrying it from CCS to MPSL is the literal expansion strategy.
- One door + role-aware landing means every marketing surface points to a single URL, and
  every user's story starts identically: *type your email, you're in.*

## 9. Sequencing guardrail

Session 1 (running now) builds magic-link auth on the single domain — **the embryo of this
exact flow**. Nothing here interrupts it. This document is **milestone-2 doctrine**: the
entrance polish (§3 page, §4 landing logic, `default_association`) lands with milestone 2's
auth/identity work; the join pipeline (§5) lands with milestone 2/8 membership work; the find
page revision (§6) lands with the marketing-site milestone. If a session is tempted to build a
league-first door because it's expedient — don't; the door is the brand.
