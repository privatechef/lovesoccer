# BallerMap — Map MVP Spec (Slice 1)

> The map is the new front door and the acquisition layer. This slice ships a **useful-alone**
> product: open `ballermap.com`, see real soccer places near you on a branded map, tap one to see
> its page and get directions — **no sign-in required**. It is independent of any association; the
> league system and pickup layer plug in *later* through the `places` registry defined here.
>
> Relationship to `MIGRATION.md` (v3): this **supersedes the tenant-scoped `venues` table**. A place
> is now a **global, public, cross-tenant atom**; `matches.venue_id` becomes `matches.place_id` → a
> global place. Fold this into the brief as v4 after the MVP is real.

---

## 1. Goal & the one thing that must be true

**Goal:** a single user in a new city, with no friends and no association, opens BallerMap and immediately finds real places to play soccer.

**The make-or-break:** the map must **never be empty**. We do not launch and hope users fill it — we **seed from OpenStreetMap** so day-one coverage is real (§4). Everything else is secondary to this.

**Done test (acceptance):**
- Open the app in a seeded city → real soccer pitches render as clustered pins on a dark, branded map in ~2s, logged-out.
- Tap a pin → a place page with type, attributes, photo-or-placeholder, and a working **Directions** button.
- "Near me" → permission prompt → a list of places sorted by distance.
- "© OpenStreetMap contributors" attribution is visible.

## 2. Explicitly OUT of scope (do not build in this slice)

Designed-for, built later — Claude Code must not pull these in:
- **Add-a-field / user contribution** (slice 2). MVP is read-only for users; only the OSM importer writes.
- **Association footprints on the map** (slice 3) — CCS rendering its match places in brand colours.
- **Pickup games + RSVP** (slice 4).
- **Dedup / claim / report / verify** workflows. Status exists in the schema but no UI.
- The embedded league app. It's the *destination reached through* the map, untouched here.

Account exists but **browsing is anonymous** — sign-in only unlocks future contribution. (Anonymous browse = acquisition; gate nothing a stranger should see.)

## 3. Data model — `places` (the global atom)

Global, public, no `association_id`. PostGIS for geo.

```sql
create extension if not exists postgis;

create table places (
  id uuid primary key default gen_random_uuid(),
  name text,                              -- may be null/derived for OSM pitches
  kind text not null default 'full_field'
    check (kind in ('full_field','small_sided','cage','indoor','stadium','wall','other')),
  geom geography(Point,4326) not null,    -- the location
  surface text check (surface in ('grass','turf','concrete','sand','mixed','unknown')) default 'unknown',
  lights boolean,                         -- null = unknown
  cost text check (cost in ('free','paid','permit','unknown')) default 'unknown',
  access text check (access in ('open','gated','unknown')) default 'unknown',
  goals boolean, parking boolean, restrooms boolean,
  address text, city text,
  photo_url text,                         -- Supabase Storage URL (later for user photos)
  source text not null default 'user' check (source in ('osm','user','import')),
  osm_id text unique,                     -- set when imported from OSM (idempotent key)
  status text not null default 'proposed'
    check (status in ('unverified','proposed','verified','closed')),
  created_by uuid references profiles,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index places_geom_gix on places using gist (geom);
create index places_status_idx on places (status);
```

**RLS:** public read; no user writes this slice (importer uses the service role).
```sql
alter table places enable row level security;
create policy place_read on places for select using (status <> 'closed');
-- no insert/update/delete policies → only service role writes (OSM importer)
```

**Two read RPCs** (the only data access the client needs):
```sql
-- Map viewport: load what's visible. Cap + (later) prioritise verified.
create function places_in_bbox(min_lng float, min_lat float, max_lng float, max_lat float)
returns table (id uuid, name text, kind text, lat float, lng float, status text)
language sql stable as $$
  select id, name, kind, st_y(geom::geometry) as lat, st_x(geom::geometry) as lng, status
  from places
  where status <> 'closed'
    and st_intersects(geom, st_makeenvelope(min_lng, min_lat, max_lng, max_lat, 4326)::geography)
  limit 800;
$$;

-- "Near me" list: sorted by distance, with the distance for the UI.
create function places_near(in_lat float, in_lng float, radius_m float default 8000)
returns table (id uuid, name text, kind text, lat float, lng float, distance_m float)
language sql stable as $$
  select id, name, kind, st_y(geom::geometry), st_x(geom::geometry),
         st_distance(geom, st_point(in_lng, in_lat)::geography) as distance_m
  from places
  where status <> 'closed'
    and st_dwithin(geom, st_point(in_lng, in_lat)::geography, radius_m)
  order by distance_m
  limit 100;
$$;
```
Full place detail (attributes, photo) is a plain row select by id for the place page.

## 4. Seeding from OpenStreetMap (the critical pipeline)

A one-off, re-runnable importer (Node script or Supabase Edge Function) — **not** user-facing.

1. **Query Overpass API** per region bounding box:
   ```
   [out:json][timeout:60];
   ( nwr["leisure"="pitch"]["sport"~"soccer|football"](BBOX); );
   out center tags;
   ```
   (`out center` gives a single lat/lng for ways/relations — use it as the point.)
2. **Transform** each element → a place:
   - `osm_id = type + id` (e.g. `way/12345`), `source='osm'`, `status='unverified'`.
   - `name` from `tags.name` (may be null — that's fine).
   - `geom` from `lat/lon` (node) or `center` (way/relation).
   - `surface`: `artificial_turf|grass→turf/grass`, else `unknown`. `lights`: `tags.lit==='yes'`. `access`: `tags.access`. `kind`: default `full_field`; `sport` hints / `leisure` for futsal→`cage`/`indoor` if obvious, else `full_field`.
3. **Upsert** on `osm_id` (idempotent; re-running updates, never duplicates).
4. **Seed scope for MVP:** start with **Greater New Orleans** (where CCS lives) so it's dense and real, plus a couple of comparison cities to prove "any city isn't empty." Expand region list later.
5. **Attribution (required):** show "© OpenStreetMap contributors" on the map. **License note (not legal advice):** OSM data is **ODbL** — using/displaying it needs attribution; producing and publishing a *derived database* can trigger share-alike. Displaying pitches with attribution is standard; revisit posture before any data export/API. Flag for a real check before scale.

## 5. Map tech

- **PostGIS in Supabase** for all geo (already chosen Supabase pays off again — no separate geo service).
- **MapLibre GL JS** for the map (open-source; no per-load lock-in). Native **GeoJSON clustering** (`cluster: true`) so thousands of pins don't melt the phone.
- **Tiles:** **MapTiler** (hosted, free tier, custom styles) for the MVP — fastest path to a branded dark map. **Protomaps (pmtiles)** is the cheap-at-scale path (self-host one file on Supabase Storage/CDN, no per-load fee) — switch later if loads grow. **Mapbox GL** is the turnkey-but-paid alternative. *(Verify current free-tier limits before launch — pricing changes.)*
- **Brand style:** dark base (ink `#0A0A0A`/near-black), cream labels, **red `#E5341F` pins**, custom soccer-ball/pin marker. Not default-map blue.
- **Geolocation:** browser Geolocation API for "near me." **Never broadcast precise *user* location** — only places. (Matters once pickup/strangers exist; build the habit now.)

## 6. Screens

**A. Map (home, `/`)** — full-screen branded map.
- Clustered place pins (GeoJSON source from `places_in_bbox` on the current viewport; debounce on move-end; cap 800).
- Floating **locate-me** button → recenters, triggers near-me.
- **Search bar:** text place search + a "near me" affordance.
- **Bottom sheet** list of nearby/visible places (name, kind icon, distance, surface/lights chips) that syncs with the map — tap a row or a pin → place preview card → place page. (Reuse the prototype's bottom-sheet pattern.)
- Attribution line pinned (OSM).

**B. Place page (`/p/{id}`)** — public, shareable, SEO-worthy.
- Header: name (or "Soccer pitch" fallback), `kind`, `status` badge (unverified/verified).
- Attribute row as icons/chips: surface, lights, cost, access, goals, parking, restrooms (hide unknowns).
- Photo or a branded placeholder (the existing map-motif card works as the placeholder).
- A mini static map / pin.
- **Directions** button → opens device maps (reuse `mapsDir` from the prototype: precise coords → `https://www.google.com/maps/dir/?api=1&destination=lat,lng`).
- Address/city if present. Share = copy URL.
- "Who plays here" / "Pickup here" → **placeholder for slices 3–4** (a quiet "Coming soon" or omitted).

**C. Near-me list** — geolocation permission → `places_near` → distance-sorted list (same row UI as the bottom sheet), each → place page.

**D. Account (optional, deferred-light)** — magic-link sign-in reusing the auth foundation. Visible as "Sign in" but **nothing in this slice requires it**; it exists so slice 2 (contribution) has an identity. Browsing is fully anonymous.

**Reuse from the prototype:** design tokens (JetBrains Mono, ink/red/cream, the dark inverted panels), bottom sheets, `mapsDir`/Directions, the place card styling. The map replaces the decorative SVG motif — but the pin/red-accent language carries over.

## 7. Build order (sub-milestones)

1. **Schema + geo:** `places` + PostGIS + GIST index + RLS (public read) + `places_in_bbox` / `places_near` RPCs.
2. **OSM importer:** Overpass fetch → transform → upsert; seed Greater New Orleans + 1–2 cities. Verify counts and attribution.
3. **Map screen:** MapLibre + branded dark style + clustered pins from `places_in_bbox` + locate-me + viewport-debounced loading.
4. **Place page:** detail select + attributes + Directions + share. Public route `/p/{id}`.
5. **Near-me + search + bottom sheet list.** Optional sign-in wired (no gating).

Ship after 5. It's a real, useful product on its own.

## 8. Open decisions (resolve before/while building)

- **Map provider:** MapLibre + MapTiler (recommended MVP) vs Protomaps (cheap at scale) vs Mapbox (turnkey, paid). Affects cost + how much map code is written.
- **Seed scope:** NOLA-only vs several metros at launch. (Empty cities = the failure mode; seed wherever you expect early users.)
- **Anonymous vs account:** recommended anonymous browse, sign-in for later contribution. Confirm.
- **Photo storage:** Supabase Storage bucket + CDN (needed once user photos arrive in slice 2).
- **OSM license posture:** attribution now; review ODbL share-alike before any data export/public API.
- **`kind` inference from OSM:** how aggressively to classify cages/indoor vs default full_field (most OSM pitches won't say). Probably default `full_field`, let users refine in slice 2.

## 9. Forward hooks (so this slice doesn't paint us into a corner)

- **Add-a-field (slice 2):** a `places` insert with `source='user'`, `status='proposed'`, on satellite imagery; RLS gains an authenticated-insert policy; dedup check (`places_near` within ~50m before create).
- **Association footprint (slice 3):** `matches.place_id` → `places.id`; an association's footprint is the distinct set of places its matches use, rendered in brand colours. Derived, self-maintaining.
- **Pickup (slice 4):** a pickup game = a lightweight match on a `place_id` + the RSVP system already built.
- **Quality (later):** `status` promotion via votes/check-ins/recent photos; `claim` a place (reuse the claim/approve pattern); `report` closed/wrong.
- **Map ↔ league IA:** the spine becomes **map → place → who plays here → association → embedded league app**, and the reverse (a player finds CCS by tapping the field they already play on).
