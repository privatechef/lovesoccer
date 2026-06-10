# BUILDLOG — Session 1

Autonomous build of SESSION1_BRIEF.md T1–T8. Started 2026-06-11.

## Status

| Task | State | Commit |
|---|---|---|
| T1 — Scaffold + deploy | in progress | |
| T2 — Supabase wired | pending | |
| T3 — Schema migration | pending | |
| T4 — Seed | pending | |
| T5 — Standings read | pending | |
| T6 — Auth + profile | pending | |
| T7 — Score-entry write | pending | |
| T8 — Prod verify | pending | |

## Decisions

- **D1 — Real data, not demo.** `data/ccs-dataset.json` (committed earlier today) holds real scraped CCS data for all three leagues, standings-verified against the site. T4 seeds from it instead of §5's illustrative fallback. Known source discrepancies are documented in the file's `data_notes`.
- **D2 — Two seasons.** The brief assumed one (`Spring 2026`); reality is Spring 2026 (Fri/Wed) + Summer 2026 (Thu) running concurrently. Both seeded `is_current=true`.
- **D3 — Node 20 via nvm.** Shell default is 18/22; every build/deploy command runs with `PATH` pinned to nvm's v20.20.2 to honor §11's Node-20 pin. `.nvmrc` + `engines` added.
- **D4 — Manual scaffold** instead of `create-next-app` (repo is non-empty: briefs, reference/, design/, data/). Same file set, current stable Next 15 + React 19 + Tailwind v4.
- **D5 — T1 slug resolution is a constant** (`css` only) since Supabase isn't wired until T2; switches to a DB lookup when the schema lands.
- **D6 — Homepage placeholder** = stripped single-screen hero per design/DESIGN_NOTES.md rule 2: warm palette tokens from `lovesoccer-home.html` `:root`, Bricolage Grotesque + Newsreader, headline "We all fell for the same game.", one CTA into /css. No base64 images ported.

## Deviations

- none yet
