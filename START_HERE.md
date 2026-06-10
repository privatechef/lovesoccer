# START HERE — LoveSoccer

**LoveSoccer** (`lovesoccer.app`) is the platform. **Crescent City Soccer (CCS)** is the first association on it, at **`lovesoccer.app/css`**. This folder **is** your starting repo — unzip it, push it to GitHub, point Claude Code at it, and build.

## What's in here

```
lovesoccer/
├─ START_HERE.md          ← you are here
├─ SETUP.md               ← step-by-step runbook: install tools, accounts, run the build, domain
├─ SESSION1_BRIEF.md      ← the executable build spec: schema §4, exact design §3a, luxury bar §3b,
│                            two surfaces §3c, tasks T1–T8 §7, build-safety §11, LOOP COMMAND §12
├─ MIGRATION.md           ← the full long-term spec (multi-tenant, path-based, milestones 1–13)
├─ PAYMENTS.md            ← payments architecture: both dues models, obligations ledger, Stripe later.
│                            Milestone 8+. NOT Session-1 scope.
├─ .gitignore             ← pre-made; keeps .env.local and secrets out of git. Don't remove.
├─ reference/
│  └─ CrescentCityLeague.jsx   ← the working prototype = the CCS app. DESIGN + DATA-SHAPE truth.
│                                 Read-only: port screens OUT of it; never edit it in place.
├─ design/
│  ├─ DESIGN_NOTES.md     ← how to treat the two HTML drafts (read before porting them)
│  ├─ lovesoccer-home.html← finished marketing homepage draft (open in a browser)
│  └─ lovesoccer-find.html← finished "find your league" + sign-in flow draft
└─ parked/
   ├─ MAP_MVP.md          ← consumer "map" concept (parked — ignore for now)
   └─ BallerMap.jsx       ← old map demo (parked — ignore for now)
```

## The shape of the product

- **`lovesoccer.app/`** — warm, human homepage (see `design/lovesoccer-home.html`). Session 1 ships only a minimal placeholder here.
- **`lovesoccer.app/css`** — the CCS association app: the precise data-terminal in `reference/CrescentCityLeague.jsx`. Every association gets a path; slug = the league's abbreviation (`/css`, `/mpsl`, `/amsa`).
- Tenancy is **path-based**; subdomains/custom domains are a later premium tier. Payments are milestone 8+ (`PAYMENTS.md`).

## Session 1 in one sentence

A live URL where **standings read from Supabase** and **one referee score-entry write persists** — schema with RLS, CCS seeded, minimal homepage, app under `/css`. (Full definition: brief §1 + §8.)

## How to move this into Claude Code

```bash
# 0. Prereqs (SETUP.md Part A): Node 20, Git, Claude Code, Supabase CLI installed;
#    GitHub + Supabase + Vercel accounts created (SETUP.md Part B) — use martin@lovesoccer.app.

# 1. Make this folder a git repo and push it
cd lovesoccer
git init && git add . && git commit -m "chore: briefs + reference + design"
git remote add origin https://github.com/<you>/lovesoccer.git
git push -u origin main          # GitHub will prompt you to authenticate — expected

# 2. Add your Supabase keys (local only — .gitignore already excludes this file)
cat > .env.local <<'ENV'
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ENV
git status                       # MUST NOT list .env.local — if it does, stop and fix

# 3. Link Supabase, then launch Claude Code FROM INSIDE this folder
supabase login && supabase link --project-ref <your-project-ref>
claude
```

**4. First instruction to Claude Code** (orientation before the loop):

> "Read `START_HERE.md` and `SESSION1_BRIEF.md` in full, then summarize the build plan and list exactly what you'll need from me (accounts, keys) before you begin. Don't write code yet."

**5. Then paste the LOOP COMMAND** from `SESSION1_BRIEF.md` §12. It builds T1→T8, gating each task on `npx tsc --noEmit && npm run build` plus its acceptance check, committing per task, and **stopping when it needs you**: GitHub/Vercel auth (T1), env vars in Vercel (T2), applying the migration (T3), the real-vs-demo seed call (T4), Supabase auth redirect URLs + your first login as martin@lovesoccer.app (T6), production deploy (T8). Clear each stop, say "continue."

**6. Domain last** (SETUP.md Part E): only after T8 passes on the `*.vercel.app` URL, point `lovesoccer.app` at Vercel and set the Supabase Site URL + redirect allow-list.

## The three rules that matter most

1. **Run `claude` from inside `lovesoccer/`** — that's how it sees the briefs and the prototype.
2. **Never commit `.env.local` or the service_role key.** A leaked service-role key bypasses all database security. The `.gitignore` handles it; verify with `git status` before the first push.
3. **Hold Session-1 scope.** No payments, no subdomains, no full marketing site, no badges — the brief's guardrails (§10) and the loop's stop conditions exist precisely so smaller-and-working beats bigger-and-broken.
