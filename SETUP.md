# LoveSoccer — Setup runbook

Get your machine and accounts ready, then kick off the build with Claude Code. Platform: **LoveSoccer** at **lovesoccer.app** — Crescent City Soccer (CCS) is the first association on it, living at `lovesoccer.app/css`. Pair this with `SESSION1_BRIEF.md` (what gets built) — this file is just *how to get to the starting line*.

Order matters. Budget ~30–40 min for Parts A–C, then hand the build to Claude Code in Part D.

---

## Part A — Install the tools (one-time, ~15 min)

**1. Node.js 20 LTS** — required for the Next.js app itself (and for the Supabase CLI). Even if you use the native Claude Code installer, you still need Node for the project.
- Easiest via nvm (mac/Linux/WSL):
  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  # restart terminal, then:
  nvm install 20 && nvm use 20 && nvm alias default 20
  node -v   # must print v20.x
  ```
- Windows (no WSL): download the 20 LTS installer from nodejs.org, then open a **new** terminal.

**2. Git** (+ identity):
```bash
git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

**3. Claude Code.** The **native installer is recommended** (zero dependencies, auto-updates):
- macOS / Linux / WSL: `curl -fsSL https://claude.ai/install.sh | bash`
- Windows (PowerShell): `irm https://claude.ai/install.ps1 | iex`
- macOS (Homebrew alt): `brew install --cask claude-code`
- npm alt (needs the Node 20 you just installed; **never use `sudo`**): `npm install -g @anthropic-ai/claude-code`

Then authenticate:
```bash
claude          # launches; completes a one-time OAuth login
claude --version
```
Claude Code needs a **paid Claude plan (Pro/Max)** or an API key to run. Docs: https://code.claude.com/docs/en/setup

**4. Supabase CLI:**
```bash
npm i -g supabase
supabase --version
```

**5. (Optional, smooths Part D) Vercel CLI:** `npm i -g vercel` — and the GitHub CLI `gh` if you like.

---

## Part B — Create accounts + grab keys (~10 min)

**1. GitHub** — create a new **private** repo named `lovesoccer` (empty, no README needed).

**2. Supabase** — **New project**:
- Name `lovesoccer`; pick a **US region near New Orleans** (e.g. `us-east-1`); set a strong **database password** and **save it**.
- After it provisions, go to **Project Settings → API** and copy three things:
  - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
  - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, secret)
  - Also note the **project ref** (the subdomain in the URL) for `supabase link`.

**3. Vercel** — sign up and **log in with GitHub** (makes deploys one click). Don't add the domain yet — that's Part E.

---

## Part C — Stage the repo with the reference files (~5 min)

```bash
git clone https://github.com/<you>/lovesoccer.git
cd lovesoccer
mkdir reference
```
- Put **`CrescentCityLeague.jsx`** in `/reference` (the design + data-shape source of truth).
- Put **`MIGRATION.md`** and **`SESSION1_BRIEF.md`** at the repo root.
- Create **`.env.local`** with your three Supabase values:
  ```
  NEXT_PUBLIC_SUPABASE_URL=...
  NEXT_PUBLIC_SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...
  ```
- Create **`.gitignore`** containing at least `.env.local` and `node_modules` **before your first commit**, so secrets never get pushed.
```bash
printf ".env.local\nnode_modules\n.next\n" > .gitignore
git add . && git commit -m "chore: reference files + brief" && git push
```

---

## Part D — Build it with Claude Code (the loop)

**1. Link Supabase (you do this — it needs your login):**
```bash
supabase login
supabase link --project-ref <your-project-ref>
```

**2. Start Claude Code in the repo:**
```bash
claude
```

**3. Paste the LOOP COMMAND** from `SESSION1_BRIEF.md` §12. Claude Code will work through tasks **T1→T8** in order, running the build gate and acceptance check on each, committing as it goes, and **stopping when it needs you**.

**4. The predictable stop points — what you'll do at each:**
- **T1 (deploy):** approve the GitHub push / Vercel project link. With the Vercel CLI: `vercel` then `vercel --prod`, or import the repo in the Vercel dashboard.
- **T2:** add the three env vars to **Vercel → Project → Settings → Environment Variables** (same values as `.env.local`).
- **T3 (schema):** confirm applying the migration (`supabase db push`). Check the tables + `v_standings` appear in Supabase.
- **T4 (seed):** make the real-vs-demo data call (see brief §5). If you brought real Thursday/Wednesday scores, say so; otherwise let it seed flagged demo results.
- **T6 (auth):** **set Supabase Auth redirect URLs** (next section) or magic links will fail. Then log in once and run brief §6 to grant yourself roles.
- **T8:** approve the production redeploy; verify on the live `*.vercel.app` URL.

Say "continue" after clearing each stop. **T1–T5 = live standings from the DB; T8 = a referee write that persists.**

---

## Part E — Point lovesoccer.app at it (do this LAST)

Keep everything on the plain `*.vercel.app` URL during the build so DNS isn't a distraction. Once T8 passes:

**1. Add the domain:** Vercel → Project → **Settings → Domains** → add `lovesoccer.app` and `www.lovesoccer.app`.

**2. Set DNS at your registrar** (wherever lovesoccer.app is registered). Vercel shows the **exact records** — use those. Typically:
- `A` record: `@` → the IP Vercel shows (commonly `76.76.21.21`)
- `CNAME`: `www` → `cname.vercel-dns.com`
- (Or switch the domain's nameservers to Vercel's, also shown in the dashboard.)

**3. Wait** for DNS to propagate; Vercel issues SSL automatically. Confirm `https://lovesoccer.app` loads the homepage and `https://lovesoccer.app/css` loads the CCS app.

**4. Update auth URLs for the real domain:** in **Supabase → Authentication → URL Configuration**, set **Site URL** to `https://lovesoccer.app` and add both `https://lovesoccer.app/**` and your `*.vercel.app/**` to the redirect allow-list.

---

## Gotchas worth pre-empting

- **Node must be 20 for the app**, even though the native Claude Code installer doesn't need Node. Check `node -v` inside the repo.
- **Never commit `.env.local` or the service_role key.** Confirm `.gitignore` is in place before the first push. The service_role key is server-only — never in a `NEXT_PUBLIC_` var or a client component.
- **Magic-link auth fails silently** if Supabase redirect URLs aren't set (Part D step T6 / Part E step 4). If login does nothing, this is almost always why.
- **Supabase free tier pauses after ~1 week of inactivity.** Fine during the build; **before Peejay relies on it, upgrade to Pro (~$25/mo)** so it never sleeps.
- **Region:** keep Supabase and Vercel both in a US region near New Orleans for snappy response.
- **One thing at a time:** don't attach the domain until the app works on `*.vercel.app`. Two new variables at once (broken app + broken DNS) is the slowest way to debug.

---

## The 60-second version

1. Install Node 20, Git, Claude Code, Supabase CLI.
2. Make GitHub repo + Supabase project + Vercel account; copy the 3 Supabase keys.
3. Clone repo; add `/reference/CrescentCityLeague.jsx`, `MIGRATION.md`, `SESSION1_BRIEF.md`, `.env.local`, `.gitignore`; push.
4. `supabase login && supabase link`; run `claude`; paste the §12 loop command; clear each stop (deploy, env vars, migrate, seed, auth).
5. After T8 passes, point lovesoccer.app at Vercel and update Supabase auth URLs.
