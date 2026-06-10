# design/ — what these files are

Two finished, viewable design drafts. Open them in a browser. They are the **visual source of truth** for the marketing surfaces, the same way `reference/CrescentCityLeague.jsx` is for the app.

- **`lovesoccer-home.html`** — the full LoveSoccer marketing homepage (warm register, §3c of the brief): real embroidered crest, vintage photography bands, app phone mockups, the three association patches (CCS / MPSL / Austin Men's), club badge wall, organizer pitch.
- **`lovesoccer-find.html`** — the "Find your league" page: searchable league combobox (crest + location + stats), select → email magic-link sign-in flow, sent-confirmation state. The flow mirrors the real Supabase magic-link auth.

## Rules for rebuilding these in Next.js (read before porting)

1. **All images are base64-embedded** so the drafts are self-contained (~1.5 MB / ~200 KB). In the real build, **extract every data URI to a file in `/public`** (crests → `/public/crests/`, photos → `/public/photos/`, mockups → `/public/app/`) and reference by URL via `next/image`. Never ship the base64 versions.
2. **Session-1 scope is only a minimal `/` placeholder** (brief §1, §3c). Port the full homepage as a *later* milestone — or if the placeholder is being built anyway, a stripped single-screen version of the hero (crest + headline + one CTA) is the right amount.
3. Keep the **two registers** distinct: these pages are the warm register; everything under `/[assoc]` is the §3a data-terminal. Don't blend them.
4. The find page's league list is **hard-coded demo data** (only CCS is real; three leagues are pure placeholders). The real page reads `associations` and live stats. The footer disclaimer ("stats shown are illustrative") exists because of this — keep honesty when porting.
5. Typography: Bricolage Grotesque + Newsreader + JetBrains Mono (Google Fonts). Palette tokens are in the `:root` of each file — port them into the Tailwind theme rather than re-deriving.
