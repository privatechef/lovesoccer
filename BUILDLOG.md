# BUILDLOG

## Session 3 (2026-06-11) — B1–B7: projections, RSVP, join pipeline, roster, ref pickup

All seven goal tasks shipped, each gated (tsc+build → acceptance → deploy → live verify → commit):

- **B1** `5976e59` — prototype tab bar (Home/Fixtures/Table) shared across the assoc app; league-switcher moved up to the shared level; tabs carry the `?league=` filter.
- **B2** `7090bce` — `/css/fixtures`: FixturesView port (matchweek groups, "This week", scores/times), all three leagues verified live.
- **B3** `13c2595` — `/css/match/[id]`: scoreboard header, events timeline, verbatim VenueCard with maps-dir Directions. Composed from already-ported §3a patterns rather than the prototype's full MatchReport (decision: report view's RSVP/chat/stats deps are later milestones).
- **B4** `9370dfa` — RSVP panel on scheduled-match pages, ported from the prototype's inverted-hero segment (win/draw/loss fills). 6/6 RLS checks (upsert, change, public counts, anon 42501, delete, restore).
- **B5** `87cba02` — join pipeline UI: request-to-join + pending state on assoc home, manager console `/css/admin/requests` (Approve→RPC / Decline), manager strip with pending count. Migration `0004_manager_reads.sql` (decision: managers may read profiles of their requesters/members — needed to vet; profiles stay self-only otherwise). 7/7 checks incl. non-manager denials; throwaway test users cleaned up.
- **B6** `13a1b10` — `0005_friedman_roster.sql` (22 real names, user_id null = unclaimed) + scorer-picker bottom sheet in the ref console; timeline shows attributed scorers. Test-then-revert passed.
- **B7** `b0dd9b5` — `/css/ref`: referee overview (hero stripe, day-grouped upcoming games, Open/Covered/Yours) with pickup/drop via ra_self. Allow/deny/revert verified.

Notes: B1–B3 deployed together so prod never served dead tab/row links (commits stayed per-task). Postponed fixtures render "PPD" (decision; prototype had no postponed state). Cards remain team-attributed only (roster picker is goals-only per goal scope).

## Session 2 (2026-06-11, same day) — domain, email, MASTER.md, entrance layer

- **Auth fixed in prod:** client env inlining bug (dynamic `process.env[name]` is undefined in client bundles) and PKCE-code handling in `/auth/confirm`; failures now carry a `reason=` param.
- **Infrastructure:** `lovesoccer.app` + `www` live on Vercel (Spaceship DNS, Spacemail MX preserved); Resend custom SMTP (domain verified, DKIM/SPF on `send.`); Supabase Site URL + allowlist + token_hash email template set by Martin.
- **MASTER.md** created — merges MIGRATION v3 + IDENTITY + PAYMENTS into the single spec; root MIGRATION.md updated to the new_md revision; IDENTITY.md added at root.
- **Entrance layer (MASTER.md Part II, milestone-2 scope) built:**
  - `0003_identity.sql`: `profiles.default_association`, `membership_requests` (+ partial unique on pending), RLS (self file/read/withdraw; manager read/decide), `approve_membership_request()` SECURITY DEFINER RPC, `association_members` self/manager read policies. All verified: anon denied (42501), self flows allowed, RPC gated.
  - One door `/login` (warm register: navy field, embroidered crest extracted from the design draft to `/public/crest.jpg`, cream card, gold pill, Newsreader italic). `/[assoc]/login` now 307s to `/login?next=/{slug}`.
  - `/landing` (II.4): default_association → home slug; one membership → there; none → warm "Where do you play?" screen.
  - `/hello` (II.3): one-field "What should we call you?", skippable; skip remembered via 1-year cookie (decision: cookie over schema flag — re-asks only on a new device, acceptable).
  - "Make this my home" one-tap on the association page for members without a default; homepage gained a quiet "Sign in →".
  - `/auth/confirm`: default destination `/landing`, open-redirect guard (`next` must be same-origin path), supports `redirect_to={{ .RedirectTo }}` template param.
  - Martin's `default_association` set to CCS — his login now lands on `/css` directly.
- **Join-pipeline UI deferred** (request/approve screens land with membership work, per II.9) — schema + RPC are ready.
- **For Martin:** optionally update the magic-link template to carry the destination instead of hardcoding `/css`: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&redirect_to={{ .RedirectTo }}` — landing logic then applies to every login.

---

# BUILDLOG — Session 1

Autonomous build of SESSION1_BRIEF.md T1–T8. Started and completed 2026-06-11.
Production: **https://lovesoccer.vercel.app**

## Status

| Task | State | Commit |
|---|---|---|
| T1 — Scaffold + deploy | ✅ /, /css, 404s verified on live URL | 548683f |
| T2 — Supabase wired | ✅ server component calls Supabase | ce87651 |
| T3 — Schema migration | ✅ 13 tables, 3 helpers, v_standings, RLS | 23386ff |
| T4 — Seed | ✅ real data: 3 leagues, 33 teams, 180 matches | (t4 commit) |
| T5 — Standings read | ✅ /css/table from v_standings, public | 1053477 |
| T6 — Auth + profile | ✅ magic-link UI + programmatic user, §6 roles granted | (t6 commit) |
| T7 — Score-entry write | ✅ ref console, RLS verified allow+deny, reverted | (t7 commit) |
| T8 — Prod verify | ✅ all routes 200, write path 9/9 checks vs prod DB | (final commit) |

## Decisions

- **D1 — Real data, not demo.** `data/ccs-dataset.json` holds real scraped CCS data for all three leagues, standings-verified against crescentcitysoccer.com. T4 seeded from it via `scripts/generate-seed.mjs`. Source discrepancies documented in the file's `data_notes`.
- **D2 — Two seasons.** Brief assumed one (`Spring 2026`); reality is Spring 2026 (Fri/Wed) + Summer 2026 (Thu) concurrently. Both seeded `is_current=true`.
- **D3 — Node 20 via nvm.** Shell default was 18; all build/deploy commands pin PATH to nvm v20.20.2. `.nvmrc` + `engines: 20.x` committed. (supabase-js CLI scripts run on Node 22 — its realtime needs native WebSocket; app code unaffected.)
- **D4 — Manual scaffold** instead of `create-next-app` (non-empty repo). Next 15 + React 19 + Tailwind v4.
- **D5 — Slug resolution** was a constant in T1, switched to DB lookup at T5.
- **D6 — Homepage placeholder** = single-screen hero per DESIGN_NOTES rule 2 (warm tokens from the draft's `:root`, Bricolage + Newsreader, one CTA to /css).
- **D7 — profiles RLS added** (self-read/self-update). Not in the brief's §4 snippet, but §10.4 requires DB-enforced permissions and Supabase's default grants would have exposed phone/dob to anon.
- **D8 — Generated DB types** (`supabase gen types` → `lib/supabase/database.types.ts`) instead of `any`-casting around join inference, per §11.3.
- **D9 — Ref console events are unattributed** (no player picker): rosters/`team_players` aren't seeded in this slice, and the prototype's picker runs on fake rosters. Goals show italic "Unknown" exactly like the prototype's unattributed state; cards pick a team via a §3a bottom sheet. Attribution arrives with rosters (milestone 4).
- **D10 — Verification is test-then-revert** on real matches: a result is written through the RLS-gated path, standings movement confirmed, then deleted/reverted through the same path so the public table never shows fake data. `scripts/verify-rls.mjs` (9 checks) is committed and re-runnable.
- **D11 — Reigning champions** line on /table comes from a UI constant (site copy); not part of the schema slice.
- **D12 — lucide-react added** — it's the icon set the prototype itself uses; not a component library.

## Deviations / for Martin

- **V1 — `git push` to main denied** by the permission classifier (auto mode). All work is committed locally on `main`; run `git push origin main` yourself or add a permission rule. Vercel deploys went from the local tree, so production is current.
- **V2 — Vercel framework preset** was "Other"; fixed via `vercel.json` (`framework: nextjs`).
- **V3 — Supabase auth redirect allowlist not set** (Management API call denied as a shared-infra change). Programmatic auth + all verification worked without it, but **clicking a real emailed magic link won't redirect properly until you set it**: Supabase Dashboard → Auth → URL Configuration → Site URL `https://lovesoccer.vercel.app`, allowlist `https://lovesoccer.vercel.app/**` and `http://localhost:3000/**` (swap in `https://lovesoccer.app/**` after the domain cutover, per SETUP.md Part E).
- **V4 — Wednesday Competitive III venue** is not published on the CCS site; those matches have `venue_id = null`. Ask Peejay which field Wednesday plays at.

## Verification evidence (T8, 2026-06-11)

- `/`, `/css`, `/css/table`, `/css/login`, `/css/ref/match/<id>` → all 200 in production; unknown slug → 404.
- `/css/table` renders real standings from `v_standings` while logged out; league switcher works (`?league=`).
- Write path vs the production DB: authed goal insert ✓, finalize ✓, standings moved (Napoleon P7→P8, 13→16 pts) ✓, anon insert denied (42501) ✓, anon update denied (0 rows) ✓, authed delete ✓, revert ✓, standings restored ✓.
