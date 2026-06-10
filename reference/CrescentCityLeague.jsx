import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Star, Check, ArrowLeft, MessageCircle, ExternalLink, ArrowLeftRight, Plus, X } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Crescent City Soccer — Matchday Programme
 * Sleek monochrome, one editorial-red accent.
 *  · Table & Fixtures · Who's In · Match Centre
 *  Everything derives from results: the table is a projection over
 *  scores; a scoreline is a projection over goal events.
 * ------------------------------------------------------------------ */

const C = {
  ink: "#0A0A0A", inkSoft: "#3F3F46", inkFaint: "#9CA3AF",
  paper: "#FFFFFF", line: "#E4E4E7", lineSoft: "#F4F4F5", cut: "#D4D4D8",
  gray: "#D4D4D8", accent: "#E5341F",
  // semantic palette — used only as meaning, never decoration
  win: "#15803D", draw: "#B45309", loss: "#E5341F", info: "#1D4ED8",
  ink2: "#18181B",
};
const F = {
  display: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  body: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
};

// Venues are real places: a name plus an address, a field/parking note, and (optionally)
// coordinates. Directions open the device maps app; coords are approximate placeholders.
const VENUES = [
  // The real Crescent City Soccer fields (from the CCS "Directions & Fields" page).
  // No coords on purpose: directions use the street address, which geocodes precisely.
  { id: "v-sjgreen", name: "SJ Green Charter School", address: "2319 Valence St, New Orleans, LA 70115", note: "Uptown" },
  { id: "v-harrell", name: "Field at Harrell Stadium", address: "8600 South Claiborne Ave, New Orleans, LA 70118", note: "Carrollton" },
  { id: "v-wheatley", name: "Field at Phillis Wheatley Elementary", address: "2300 Dumaine St, New Orleans, LA 70119", note: "Bayou St. John" },
  { id: "v-panam", name: "Pan-American Stadium", address: "194 Zachary Taylor Dr, New Orleans, LA 70124", note: "City Park" },
];

// Build a maps-app directions URL. Uses precise coords when present, else the address/name.
// Works cross-platform; iOS hands off to Apple Maps.
const mapsDir = (v) => {
  if (!v) return "#";
  const dest = (v.lat != null && v.lng != null) ? `${v.lat},${v.lng}` : (v.address || v.name || "");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
};

function VenueCard({ venue, label = "Venue" }) {
  if (!venue) return null;
  return (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", background: "#fff", display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
      <div aria-hidden style={{ flexShrink: 0, position: "relative", height: 88, background: "linear-gradient(157deg,#1E1E22,#0A0A0A)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px)",
          backgroundSize: "22px 22px" }} />
        <svg viewBox="0 0 300 88" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M-10 66 C60 52, 90 38, 150 44 S260 28, 320 16" fill="none" stroke="rgba(229,52,31,0.5)" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" />
        </svg>
        <span style={{ position: "absolute", left: "50%", top: "48%", transform: "translate(-50%,-100%)" }}>
          <span style={{ display: "block", width: 17, height: 17, borderRadius: "50% 50% 50% 0", background: C.accent, transform: "rotate(-45deg)", border: "2px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.4)" }} />
        </span>
        <span style={{ position: "absolute", left: 13, top: 11, fontSize: 9.5, letterSpacing: 1.7, textTransform: "uppercase", color: "#A1A1AA", fontWeight: 700 }}>{label}</span>
      </div>
      <div style={{ padding: "13px 15px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 17, color: C.ink, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{venue.name}</div>
        {venue.address && <div style={{ fontSize: 12.5, color: C.inkSoft, marginTop: 3, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{venue.address}</div>}
        {venue.note && <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 4 }}>{venue.note}</div>}
        <a href={mapsDir(venue)} target="_blank" rel="noopener noreferrer" className="ccs-tap flex items-center justify-center"
          style={{ marginTop: "auto", gap: 7, width: "100%", padding: "12px", borderRadius: 12, background: C.ink, color: "#fff", textDecoration: "none", fontFamily: F.display, fontWeight: 700, fontSize: 14.5 }}>
          Directions <ExternalLink size={15} color="#fff" />
        </a>
      </div>
    </div>
  );
}

const DIVISIONS = [
  {
    id: "fo40",
    label: "Friday Over 40",
    start: "2026-04-10",
    min: 11, ideal: 14, len: 90,
    champions: "Swamp Chickens",
    teams: ["Jerusalem FC", "Motagua FC", "Napoleon FC", "Charleville FC",
      "Swamp Chickens", "Dareelis Nola", "Zinnia FC", "Friedman FC"],
    // Transcribed from the CCSL schedule. Scores recompute the table automatically.
    realFixtures: [
      // Matchweek 1 — Apr 10
      { r: 1, date: "2026-04-10", time: "6:00 PM", h: "Friedman FC", a: "Swamp Chickens", hs: 1, as: 6 },
      { r: 1, date: "2026-04-10", time: "7:00 PM", h: "Zinnia FC", a: "Dareelis Nola", hs: 2, as: 10 },
      { r: 1, date: "2026-04-10", time: "8:00 PM", h: "Jerusalem FC", a: "Napoleon FC", hs: 3, as: 2 },
      { r: 1, date: "2026-04-10", time: "9:00 PM", h: "Charleville FC", a: "Motagua FC", hs: 0, as: 7 },
      // Matchweek 2 — Apr 17
      { r: 2, date: "2026-04-17", time: "6:00 PM", h: "Motagua FC", a: "Swamp Chickens", hs: 7, as: 1 },
      { r: 2, date: "2026-04-17", time: "7:00 PM", h: "Dareelis Nola", a: "Napoleon FC", hs: 2, as: 0 },
      { r: 2, date: "2026-04-17", time: "8:00 PM", h: "Charleville FC", a: "Zinnia FC", hs: 9, as: 0 },
      { r: 2, date: "2026-04-17", time: "9:00 PM", h: "Jerusalem FC", a: "Friedman FC", hs: 4, as: 2 },
      // Matchweek 3 — Apr 24
      { r: 3, date: "2026-04-24", time: "6:00 PM", h: "Charleville FC", a: "Friedman FC", hs: 3, as: 0 },
      { r: 3, date: "2026-04-24", time: "7:10 PM", h: "Motagua FC", a: "Swamp Chickens", hs: 3, as: 3 },
      { r: 3, date: "2026-04-24", time: "8:05 PM", h: "Napoleon FC", a: "Dareelis Nola", hs: 5, as: 7 },
      { r: 3, date: "2026-04-24", time: "9:00 PM", h: "Jerusalem FC", a: "Zinnia FC", hs: 5, as: 4 },
      // Matchweek 4 — May 1
      { r: 4, date: "2026-05-01", time: "6:00 PM", h: "Dareelis Nola", a: "Swamp Chickens", hs: 1, as: 6 },
      { r: 4, date: "2026-05-01", time: "7:00 PM", h: "Zinnia FC", a: "Friedman FC", hs: 7, as: 4 },
      { r: 4, date: "2026-05-01", time: "8:00 PM", h: "Motagua FC", a: "Jerusalem FC", hs: 0, as: 5 },
      { r: 4, date: "2026-05-01", time: "9:00 PM", h: "Napoleon FC", a: "Charleville FC", hs: 2, as: 1 },
      // Matchweek 5 — May 8
      { r: 5, date: "2026-05-08", time: "6:00 PM", h: "Charleville FC", a: "Swamp Chickens", hs: 1, as: 4 },
      { r: 5, date: "2026-05-08", time: "7:00 PM", h: "Friedman FC", a: "Motagua FC", hs: 0, as: 5 },
      { r: 5, date: "2026-05-08", time: "8:00 PM", h: "Zinnia FC", a: "Napoleon FC", hs: 1, as: 7 },
      { r: 5, date: "2026-05-08", time: "9:00 PM", h: "Jerusalem FC", a: "Dareelis Nola", hs: 3, as: 3 },
      // Matchweek 6 — May 15
      { r: 6, date: "2026-05-15", time: "6:00 PM", h: "Napoleon FC", a: "Zinnia FC", hs: 7, as: 2 },
      { r: 6, date: "2026-05-15", time: "7:00 PM", h: "Friedman FC", a: "Motagua FC", hs: 1, as: 5 },
      { r: 6, date: "2026-05-15", time: "8:00 PM", h: "Charleville FC", a: "Dareelis Nola", hs: 3, as: 0 },
      { r: 6, date: "2026-05-15", time: "9:00 PM", h: "Jerusalem FC", a: "Swamp Chickens", hs: 5, as: 2 },
      // Matchweek 7 — May 22
      { r: 7, date: "2026-05-22", time: "6:00 PM", h: "Zinnia FC", a: "Motagua FC", hs: 5, as: 14 },
      { r: 7, date: "2026-05-22", time: "7:00 PM", h: "Friedman FC", a: "Napoleon FC", hs: 2, as: 6 },
      { r: 7, date: "2026-05-22", time: "8:00 PM", h: "Charleville FC", a: "Swamp Chickens", hs: 4, as: 1 },
      { r: 7, date: "2026-05-22", time: "9:00 PM", h: "Dareelis Nola", a: "Jerusalem FC", hs: 0, as: 3 },
      // Matchweek 8 — May 29 (upcoming)
      { r: 8, date: "2026-05-29", time: "6:00 PM", h: "Friedman FC", a: "Swamp Chickens" },
      { r: 8, date: "2026-05-29", time: "7:00 PM", h: "Charleville FC", a: "Motagua FC" },
      { r: 8, date: "2026-05-29", time: "8:00 PM", h: "Zinnia FC", a: "Dareelis Nola" },
      { r: 8, date: "2026-05-29", time: "9:00 PM", h: "Jerusalem FC", a: "Napoleon FC" },
      // Matchweek 9 — Jun 5 (upcoming)
      { r: 9, date: "2026-06-05", time: "6:00 PM", h: "Napoleon FC", a: "Swamp Chickens" },
      { r: 9, date: "2026-06-05", time: "7:00 PM", h: "Zinnia FC", a: "Jerusalem FC" },
      { r: 9, date: "2026-06-05", time: "8:00 PM", h: "Dareelis Nola", a: "Motagua FC" },
      { r: 9, date: "2026-06-05", time: "9:00 PM", h: "Friedman FC", a: "Charleville FC" },
      // Matchweek 10 — Jun 12 (upcoming)
      { r: 10, date: "2026-06-12", time: "6:00 PM", h: "Zinnia FC", a: "Swamp Chickens" },
      { r: 10, date: "2026-06-12", time: "7:00 PM", h: "Friedman FC", a: "Dareelis Nola" },
      { r: 10, date: "2026-06-12", time: "8:00 PM", h: "Jerusalem FC", a: "Charleville FC" },
      { r: 10, date: "2026-06-12", time: "9:00 PM", h: "Motagua FC", a: "Napoleon FC" },
    ],
  },
  {
    id: "tco30",
    label: "Thursday Coed Over 30",
    start: "2026-05-28",
    min: 11, ideal: 14, len: 90,
    season: "Summer 2026",
    champions: "Grey Iguanas / Lower 90's Kids",
    teams: ["Grey Iguanas", "Further Uptowners", "Boca Seniors", "Lower 90's Kids",
      "Carli Lloyds", "Shiesty FC", "Too Easy FC", "Muchachas Salvajes", "Habibi FC",
      "Junk Drawer", "Melias Squad", "Bad Touch", "St.Ann FC", "Good Vibrations"],
    // Published table transcribed from the CCS page (display order preserved).
    realStandings: [
      { team: "Grey Iguanas", P: 13, W: 12, D: 1, L: 0, GF: 124, GA: 32, Pts: 37 },
      { team: "Further Uptowners", P: 13, W: 10, D: 1, L: 2, GF: 59, GA: 27, Pts: 31 },
      { team: "Boca Seniors", P: 14, W: 9, D: 2, L: 3, GF: 53, GA: 48, Pts: 29 },
      { team: "Lower 90's Kids", P: 12, W: 9, D: 1, L: 2, GF: 62, GA: 29, Pts: 28 },
      { team: "Carli Lloyds", P: 12, W: 9, D: 0, L: 3, GF: 48, GA: 37, Pts: 27 },
      { team: "Shiesty FC", P: 12, W: 7, D: 2, L: 3, GF: 64, GA: 52, Pts: 23 },
      { team: "Too Easy FC", P: 13, W: 6, D: 1, L: 6, GF: 41, GA: 44, Pts: 19 },
      { team: "Muchachas Salvajes", P: 12, W: 5, D: 0, L: 7, GF: 49, GA: 59, Pts: 15 },
      { team: "Habibi FC", P: 11, W: 4, D: 0, L: 7, GF: 34, GA: 49, Pts: 12 },
      { team: "Junk Drawer", P: 12, W: 2, D: 3, L: 7, GF: 40, GA: 59, Pts: 9 },
      { team: "Melias Squad", P: 10, W: 3, D: 0, L: 7, GF: 30, GA: 45, Pts: 9 },
      { team: "Bad Touch", P: 11, W: 1, D: 1, L: 9, GF: 26, GA: 62, Pts: 4 },
      { team: "St.Ann FC", P: 12, W: 0, D: 0, L: 12, GF: 24, GA: 69, Pts: 0 },
      { team: "Good Vibrations", P: 11, W: 0, D: 1, L: 10, GF: 17, GA: 86, Pts: 1 },
    ],
    // Summer 2026 schedule — first weeks transcribed from the CCS page (verify the rest).
    realFixtures: [
      { r: 1, date: "2026-05-28", time: "6:00 PM", field: "SJ Green Charter School", h: "Melias Squad", a: "Carli Lloyds" },
      { r: 1, date: "2026-05-28", time: "7:00 PM", field: "SJ Green Charter School", h: "Further Uptowners", a: "Bad Touch" },
      { r: 1, date: "2026-05-28", time: "8:00 PM", field: "SJ Green Charter School", h: "Grey Iguanas", a: "Lower 90's Kids" },
      { r: 1, date: "2026-05-28", time: "9:00 PM", field: "SJ Green Charter School", h: "Boca Seniors", a: "Muchachas Salvajes" },
      { r: 1, date: "2026-05-28", time: "6:00 PM", field: "Field at Phillis Wheatley Elementary", h: "St.Ann FC", a: "Shiesty FC" },
      { r: 1, date: "2026-05-28", time: "7:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Junk Drawer", a: "Habibi FC" },
      { r: 1, date: "2026-05-28", time: "8:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Too Easy FC", a: "Good Vibrations" },
      { r: 2, date: "2026-06-04", time: "6:00 PM", field: "SJ Green Charter School", h: "Muchachas Salvajes", a: "Good Vibrations" },
      { r: 2, date: "2026-06-04", time: "7:00 PM", field: "SJ Green Charter School", h: "Carli Lloyds", a: "Lower 90's Kids" },
      { r: 2, date: "2026-06-04", time: "8:00 PM", field: "SJ Green Charter School", h: "Boca Seniors", a: "Shiesty FC" },
      { r: 2, date: "2026-06-04", time: "9:00 PM", field: "SJ Green Charter School", h: "St.Ann FC", a: "Bad Touch" },
      { r: 2, date: "2026-06-04", time: "6:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Junk Drawer", a: "Grey Iguanas" },
      { r: 2, date: "2026-06-04", time: "7:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Melias Squad", a: "Habibi FC" },
      { r: 2, date: "2026-06-04", time: "8:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Too Easy FC", a: "Further Uptowners" },
      { r: 3, date: "2026-06-11", time: "6:00 PM", field: "SJ Green Charter School", h: "Carli Lloyds", a: "Grey Iguanas" },
      { r: 3, date: "2026-06-11", time: "7:00 PM", field: "SJ Green Charter School", h: "Muchachas Salvajes", a: "Lower 90's Kids" },
      { r: 3, date: "2026-06-11", time: "8:00 PM", field: "SJ Green Charter School", h: "Boca Seniors", a: "Habibi FC" },
      { r: 3, date: "2026-06-11", time: "9:00 PM", field: "SJ Green Charter School", h: "St.Ann FC", a: "Shiesty FC" },
      { r: 3, date: "2026-06-11", time: "6:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Melias Squad", a: "Too Easy FC" },
      { r: 3, date: "2026-06-11", time: "7:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Junk Drawer", a: "Further Uptowners" },
      { r: 3, date: "2026-06-11", time: "8:00 PM", field: "Field at Phillis Wheatley Elementary", h: "Good Vibrations", a: "Bad Touch" },
    ],
  },
  {
    id: "wc3",
    label: "Wednesday Competitive III",
    start: "2026-05-13",
    min: 11, ideal: 14, len: 90,
    season: "Spring 2026",
    champions: "Krizevici FC",
    teams: ["Nolatinos", "Redeem Team", "Krewe De Brew", "Martin Win Cellar", "Krizevici FC",
      "We Dhem Boys", "Zesty Creoles", "Rougaroux FC", "Loyola FC", "Real Metairie", "Westbank"],
    // Published table transcribed from the CCS page (display order preserved).
    realStandings: [
      { team: "Nolatinos", P: 2, W: 2, D: 0, L: 0, GF: 4, GA: 2, Pts: 6 },
      { team: "Redeem Team", P: 2, W: 2, D: 0, L: 0, GF: 9, GA: 4, Pts: 6 },
      { team: "Krewe De Brew", P: 3, W: 2, D: 0, L: 1, GF: 8, GA: 4, Pts: 6 },
      { team: "Martin Win Cellar", P: 3, W: 2, D: 0, L: 1, GF: 10, GA: 4, Pts: 6 },
      { team: "Krizevici FC", P: 1, W: 1, D: 0, L: 0, GF: 3, GA: 1, Pts: 3 },
      { team: "We Dhem Boys", P: 2, W: 1, D: 0, L: 1, GF: 4, GA: 3, Pts: 3 },
      { team: "Zesty Creoles", P: 2, W: 1, D: 0, L: 1, GF: 7, GA: 3, Pts: 3 },
      { team: "Rougaroux FC", P: 3, W: 1, D: 0, L: 2, GF: 6, GA: 8, Pts: 3 },
      { team: "Loyola FC", P: 2, W: 0, D: 0, L: 2, GF: 3, GA: 6, Pts: 0 },
      { team: "Real Metairie", P: 2, W: 0, D: 0, L: 2, GF: 4, GA: 12, Pts: 0 },
      { team: "Westbank", P: 2, W: 0, D: 0, L: 2, GF: 3, GA: 6, Pts: 0 },
    ],
    // Spring 2026 schedule — first weeks transcribed from the CCS page (verify the rest).
    realFixtures: [
      { r: 1, date: "2026-05-13", time: "6:00 PM", h: "Redeem Team", a: "Martin Win Cellar" },
      { r: 1, date: "2026-05-13", time: "7:00 PM", h: "Krewe De Brew", a: "We Dhem Boys" },
      { r: 1, date: "2026-05-13", time: "8:00 PM", h: "Loyola FC", a: "Krizevici FC" },
      { r: 1, date: "2026-05-13", time: "9:00 PM", h: "Real Metairie", a: "Rougaroux FC" },
      { r: 1, date: "2026-05-13", time: "10:00 PM", h: "Nolatinos", a: "Westbank" },
      { r: 2, date: "2026-05-20", time: "6:00 PM", h: "Loyola FC", a: "Zesty Creoles" },
      { r: 2, date: "2026-05-20", time: "7:00 PM", h: "Westbank", a: "Martin Win Cellar" },
      { r: 2, date: "2026-05-20", time: "8:00 PM", h: "Nolatinos", a: "We Dhem Boys" },
      { r: 2, date: "2026-05-20", time: "9:00 PM", h: "Real Metairie", a: "Redeem Team" },
      { r: 2, date: "2026-05-20", time: "10:00 PM", h: "Rougaroux FC", a: "Krewe De Brew" },
      { r: 3, date: "2026-05-27", time: "6:00 PM", h: "Krizevici FC", a: "Zesty Creoles" },
      { r: 3, date: "2026-05-27", time: "7:00 PM", h: "Real Metairie", a: "We Dhem Boys" },
      { r: 3, date: "2026-05-27", time: "8:00 PM", h: "Nolatinos", a: "Rougaroux FC" },
      { r: 3, date: "2026-05-27", time: "9:00 PM", h: "Krewe De Brew", a: "Westbank" },
      { r: 3, date: "2026-05-27", time: "10:00 PM", h: "Martin Win Cellar", a: "Loyola FC" },
      { r: 4, date: "2026-06-03", time: "6:00 PM", h: "Zesty Creoles", a: "Redeem Team" },
      { r: 4, date: "2026-06-03", time: "7:00 PM", h: "Martin Win Cellar", a: "Rougaroux FC" },
      { r: 4, date: "2026-06-03", time: "8:00 PM", h: "We Dhem Boys", a: "Loyola FC" },
      { r: 4, date: "2026-06-03", time: "9:00 PM", h: "Krewe De Brew", a: "Nolatinos" },
      { r: 4, date: "2026-06-03", time: "10:00 PM", h: "Krizevici FC", a: "Real Metairie" },
    ],
  },
];

/* ===== Clubs: a club owns one or more teams (teams keep their own
   fixtures, standings, roster, roles & chat). A team not grouped here
   is treated as its own single-team club. ===== */
const FRIEDMAN_LOGO = "data:image/jpeg;base64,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";

const M_PHOTO = "data:image/jpeg;base64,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";
const B_GOAL = "data:image/jpeg;base64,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";
const B_LEAD = "data:image/jpeg;base64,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";
const B_YEL = "data:image/jpeg;base64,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";
const B_VET = "data:image/jpeg;base64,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";
const B_G25 = "data:image/jpeg;base64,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";
const MARTIN_BADGES = [
  { key: "goal", img: B_GOAL, title: "Best Goal Scorer", sub: "Over 40 \u00b7 Autumn 2025", honour: true },
  { key: "lead", img: B_LEAD, title: "Leading Scorer", sub: "Over 40", honour: true },
  { key: "g25", img: B_G25, title: "25 Goals", sub: "Career milestone" },
  { key: "vet", img: B_VET, title: "Veteran", sub: "100+ games played" },
  { key: "yel", img: B_YEL, title: "10 Yellow Cards", sub: "Career discipline" },
];
const MARTIN_HISTORY = [
  { season: "Spring 2026", league: "Friday Over 40", finish: "In progress", pos: 8, of: 8, apps: 6, goals: 4, current: true },
  { season: "Autumn 2025", league: "Friday Over 40", finish: "Runners-up", pos: 2, of: 8, apps: 18, goals: 19, honour: true },
  { season: "Spring 2025", league: "Friday Over 40", finish: "4th", pos: 4, of: 8, apps: 16, goals: 11 },
  { season: "Autumn 2024", league: "Friday Over 40", finish: "5th", pos: 5, of: 8, apps: 15, goals: 10 },
  { season: "Spring 2024", league: "Friday Over 40", finish: "3rd", pos: 3, of: 8, apps: 17, goals: 12 },
  { season: "Autumn 2023", league: "Friday Over 40", finish: "6th", pos: 6, of: 8, apps: 14, goals: 7 },
  { season: "Spring 2023", league: "Friday Over 40", finish: "4th", pos: 4, of: 8, apps: 16, goals: 9 },
  { season: "Autumn 2022", league: "Friday Over 40", finish: "7th", pos: 7, of: 8, apps: 13, goals: 6 },
];


const REF_DOT = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUEBAQEAwUEBAQGBQUGCA0ICAcHCBALDAkNExAUExIQEhIUFx0ZFBYcFhISGiMaHB4fISEhFBkkJyQgJh0gISD/2wBDAQUGBggHCA8ICA8gFRIVICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICD/wAARCACEAIQDASIAAhEBAxEB/8QAHQAAAgICAwEAAAAAAAAAAAAAAAcFBgQIAQIDCf/EAEcQAAEDAwMCAwQHBAYHCQAAAAECAwQFBhEAEiEHMRNBURQiYXEIFTJCUoGRI2KhsRYkM6LBwkNTgpKjstE0VGNyc3TS4vD/xAAZAQACAwEAAAAAAAAAAAAAAAADBAABAgX/xAAyEQACAQIEAwYGAgIDAAAAAAABAgADERIhMUEEUWETcYGRsdEiMqHB4fAUciNSM0JT/9oADAMBAAIRAxEAPwDaPRo1FT7io9MWtE2chtbfCk/hOM4PkDgg99LswUXY2hgCchJRSglJUohKUjJJOAB66rlUvi2aQ0pyXU2wB6ef640pOp/XWj02mOU6jrEqS97qW2zuUsnsDj444Gef00saJ0lq1xRW6tfNeqLDsklw06OQktgnIC1nPOPIDjtnSdXiQoxXsOdr37h99IwlEscNrn0744q39Im0aYlQZcQ4oeqsn9ONUGZ9KB+U6pqj056Ss8JTHaKif0GdYUWg9HqBXlUCLSI1RrjSFrEd8KkuqUlG/b7/ALoWR2HnqzdP7riXVQ5c+mUU0iIxIMdtI2pK8JBJ2oAxjIGNJVOKIXHhYjqQuumQz+sYShdsNwD5yqL6vdXKsM06z6upKvvKjrQn+9xrHVc3XeSSpNruthX3XHmk/nyrWJ1CuvqVRazIWxJYp1GcqKYMNxUcFbiSndvyQcpGCM+usK851/2xbtD+u7okRZT9TfjPvRlIAdY90pc4Hu4AV7vx50RQz4bBfi0zY7XmTZcVy2XRRJYVjr0n3/6PpIB5xKZyr+9ruLz66wl73rRmLx/qVIX/AMp1G0mvz6zfN9CmXjOk0qJTX5EFxtQ2JJSnBSCPunIGuvTWs3nXZ9ElG80VFlbq11CmOBAcYZScBZJ5O444GCM+eqIdVLMqi1v9hqL8/wBMgKkgAnO/+uxtJxrr3f8ARlYrltVWOhPfxYzgSPzIxqy0f6UVKfcS3PaQk+e5OCP0xrx6kXnWLMpNLm0qOxJMuX7Mtl5SgV5SSnbgjzHPzGoen3HbFzorcO/LVp9Kn0XaZjc1tDgSk8ZCwM9yBjPORjOspXY0xVwG3RvDQ3ltTAfBiF+o+4tHTRes9nVhKNsxDaleQWD/ADx/PV6gVmmVMD2Ka28SMhIOCfy8/wAtakxOnnS272nJNo1WRAeSNyhAkE+Hn1bcyQP01gwalcXRi8o/1vNfqdBllPgztuNih5EZISsenmPhkaYp8SWbADnyIsfDa8E9GwxEZcwbibqDRqlW51Ktm4ITbzM9oLUBnYcjPy7j5fxOrfHkx5bIejPIdbJI3JORkcEfPTyVEf5TFmRl1E9tGjRokzDWq30k2nmmnJLbrjW2qNJWpCsHY4wnj5ZTn562p1rh9JaIXLYq7gH2UwpAPyWtB/w0Cpqn9h7Qi6N3GY9qdN7TthbVSgQ1zZ5SFCbNX4ricj7o4CfyGfjpW3jJrdzSb9nvVqZCTajzYhwY69rePE2laj3JwM/M9+MaedvSDKtSkSSonxYbKifX3BpQXHbd6t33ekGiW57bBuplKUy3HAhpoe7uUTnghWRg8+eDrh8JVJrM1RviyzPQi+vS86fEIBTUIMuncbadZWbui1SpXlbdeorivrVy32KolSR78h1kEr+aiEn54xq9dBagiXa9bayhK/rEyA2k9krQDx8MjGpumdOGGana1WcuGS45QIbcVtEcJShxSVKK8q5O0k7dvoPnqBue57Z6Xy5NOs+gRlVeUQuURna2DlSQrJ5PJISMAA/EDRqlZa9L+PTFzt0sTr4QaUjSftnNh+Jm9cI02bbtEiU6mTJsoVDxwiKwp3alKCDnbnB94Y9edcdWaXXblhWuaTbUqeGZHtkhsBILYKU/s1hRwCckenB1SIPXa52ZSRUIkN1J+02Wi3kfBSVH+R1c5PWRubRW/wCjdAfn1pxYaEQnf4e7sr3eVgkfDHngaytLiKPZgIDhvnfLPnpLapRqYyW1t9JgMW9cNNve/J1Ps1xinVOnvR4TcctpQVbUpASkHjccnsNY/TOLXrfqlEpLtgv051YeZqFWeYOXW+VoAUDgYIAyc54A1ns2n1muSF9aVa8IVBiLbLyWIyy4QjG7s1x2/fOvOlWf1ZXQYNw2v1BaqseYwmQ0xOC2VLSeQDv3JB+BI+eikgoUZ1zsP+2wsM9IMZMGCt9Od9J26vVemovayKTUZaI0diYJ0tawdqG96QD8fsr4HOl9Wqgmq0a+qvEVv+vq+xDYUPvISXHOP+HpiUjqWl6oItnqbQmIEpwDw33GkuR3geArnKdp/GklPy1dq/ZFvXBbLNDEcU6PHcD8ZcFKWywsfeTxjnPPr+mspWHC4KdRSLb3uCL3uPG2801Pt8To3hvpaLVNvOnq/XqDaXs9LchW+mKpSAW0KeUhCdy9oznKs5AzlIOvK1bmuObWlWdX47F10B6omkmTKSArckFWfMqASknnn0IOrrb9pSLIjXFXGahLuiuykAkKCUuLKeUI7k7jkE5PkMDXh0XgOw7BeMplxqa9UH3JCHmyhQUMJ7EZ7D+J1l66GmxyYDCBzvbM85a0mxqNL3J5WvpylJvOyKTad22yxbUqfG+t5nhuRjI3NoQFJ+ySM85xyTrb2xUbbXDmc+LJeWD8AspH8E61qu5aZnXqy4J5RDZXLPx5Ur/INbQWgyWLKo7avtGMlZ+aveP89O8KzOEZzc4fUn2i1YBSwUWF/t+ZOaNGjXRisNIv6Q8cOWdWTtzmlBf+5IB/zaemk715b32ZUuCQaPKyPkps6Xr5KD1HqIWnrbofSVjp897R02txwqz/AFJCc49OP8NUWuXpXL1s5qDZEdaKlNqb0BamzhTTLYz4hV90FKkZV5ZI8xr3pdzybV+jzR69GZD7kZLSSgjgpL+FD9MjPxGqZ/R1K5ctFLuIUW1qrOTtdCsyZIcCF+zsoTyrBWAScD3U5zjXIo0F7R6jbMbbjLXLfUG29o/UqnAqLuM/Hr5x70Kms0e2KbSY7yX2ocdLPipOQ4QPeVx6qzrVi/aXU5XWutUtTig9Km7mio4BQsApPy2/y1tlFgRqfBj06Cz4MaM2llptPOEpGB89LWqW5Srw6rt1J1iQyzAgqaEpCgA8tLqmw4jz/ZqJGfUDyxlbg+I7J3qNyMPxFHtEVBzi/wCmfTyozLrTMqcFt+lwWvaApxhTrcxK0kJCARhXBz8Mds6cFhv2u/eNRlUa3xSRLjhpKXIaWPGKFLSvaEkgpIAyTjO3HOvK2rhpqFm350pMet02Q4ylO1LBfbDhAKAnAIIwMDsc6nrSROmXHVajUX5AVGW5FbYUpKgjlJXlQSkkbs7QfsgfHOsV+Ieq7F8tLfu95dOkqKMMsFOpcG2rZXTqchxUOI28tpp1e8JSdy/DBPZA7AeQ451HWo4m6Ok9IW82mAipUwIUiD+wDIUCkhvH2MDt6akLgqESl2xVahOWW4seI6txYBOBtI7D5jSu6fxqzeVhUe3Xy7S7bpLPsVQ2ObX6i8k5Uykj+zaG4BRzlXYaqmhemajG2Yz8/MymYK4QctJYb3o9j1axKTbhZL7TwEaiqpjPtDjK0jbvQU8bEgZXk4IB88aqfSqvVRmVU+n9xKzVKGtSEKJzvbScEZPcDIIP4VD005334dBoq1NxHG4MJkAR4TBWUoGAEobTyceg9NIWuz4w+kfbFdpzMmOzWoqW3USmFMOEguMkqQoZHCU8+eAdM0T21J6RGWZB6jP6jWCqf46iuNcge4/mS14sXBQOocG8aEpUinuBmJWIyFZCE5wFrT6bVD3vIp9Dq427dca4qncEVgE/VE0xN/fxE4+1/vBY/IaqPUiihVUpVepVcao9ZdzDSmUSmPPTgnwnFdknBUBu4IJHGAdQdj1JFr3FSrSbjrNVrMyTJqpWdxYCN6G28+f2ConPn8dTs1rcOGGbAd2mefOwFgfCXjNOsVOhPrM2d+3+kTLWnn2KhLIH4SWz/wDLW3VNa8Ckw2Bx4bDaP0SBrUJnLv0gLpyDlNKCc+Y91vW4qBhtIHkAP4a6nCaD+q+l4jX1PeZ20aNGn4tDSa69veHZ1T5Hu0eR/ecQP8NOXSF+kZIDdnVpO7BFOZbHP45B/wCml6+agcyPUQlPIk9D6RVJrcWgdFrNYrFP9soNUSuJUUjhSUL3KSoHyIIJHy1FWlSKPSb3tlU+oGpSSt5NKipVhuMwhbmZTqvU7VEJHHmew1YqtOh0XonbDdZoxqtBksNMTwk4cZ3J3NuIPkQrP5kc+tAqSaLQbNrNTp85yfUJsZ6nQHs4DEJK2wVEfjWl0A+nPqdI0vjRgLjESO/XytfPmI0/wspOwH28+nIyXv7rJLnLeo9nvKixMltVRGQt/wBQ3+FP73c+WNSlhX1byOlzsW5qsqBNoi/6m+1777iVghBbT/pDwULQeCACcEAhAQVqKykqJSsZ8PuFjz49R+vpzrvJ2pSQhQWknhXkTwQfzBwflpv+FSCCkBF/5NQtjMbtcuuj3BVWq9cNFdXSmYrhjtM7W1yXXVBCtqiMpKVblck7dvnnOqTDve4KMpUeiXFUmITalKZSh4tkpzk7kgkA4OfPnOqyma6YJiuPqLaSSlJ5xkDJHp9kZ+WsyJSUOSGGWphkTXkpLcZhhSitSk5CMnHJB8gdEXh6dNcJGUw1V3N940aL11uiK0YdYjxa/FdBbW1Ja99wHKdm5P2gfiDntp9W7WVQ6I1Fj2SYMVgqbDVMdZU0lQPv7UKKFYCtwzjkg99a2UnpzVqPVYkurvOGoxlImN0qmxjLfVtIKSs5CEpzjzV8tMmdWLvgU636dW6MzFgofQHEqltI8falSlA5XjH3lZ4z88a4/FpSawoAfvLS86FAuLmoTGtULzZhJYUxRqnKfKsuw0M7JKGscuobJ/bAHAIQSRknSlnSEXj9KFlyIS5Ct2MEuL7jegKz/wARzb/snVkrN5wLjtaHGtWUqVUy8lSG2wPEbdSSr3cHjhJO8HGPPnXv04slFl28tEhaZFYmqDk19JyAfJtJ8wnJ58ySfTS1Jlo0mZhZjcAd+p8IZ1NR1AN118tp59UUUVVhOIuBl1dPXJaQt9jlyMSSA6n8WDwU+YJGlxTpTVnV5tXiord0VGQxTocpOSgRShol8A/eWFgYP4T8csPqhWYdJt+AxVoXtdGqUv2OckHBS2UkhST5KSoBQ+Wl7RVUa2LziwIjJr90qlfVsFxf9nEjoPhh0gd1lIUfgBwRnTfCA/xyCCQb5bH2tbPmLQHEEdsLdP3r05SfGW/pD3OhPZyklQPqA2g/4a3FZVuYbV+JIP8ADWnkxPgfSQkpB/7XRVpGeN37Ij/LrbqlO+PRYD2c+JHbV+qBp7hTkP6r6Wi1cZnvMzNGudGn4tONa5fSWWoWlWgM42QU9+37RZ1sbrXP6SjCnLXrRSOUswnvyDq0/wCOgVdU/sPWETRu4+kwZSn4/R+KuPSGKylqnMF6A8CRIa2DelIH3scjvyPlpIpRZVVo9S+pRJjtyae41EgyHN6ostS0Ejd95KggFJPmFeg0xqT1ls6mUWn0+YucmVFjNtObWMpCkpAODnVcq94dH6k87OYpz0GqlYebmNQ8ftUqCkqWgK2rGQMgjnnz1y+GStTuGptmdR9x99Y7Xem9iHGWxiMp7UiW4iFEiuynnDlLDSFLWT6oCQTnUjXKLW6UYgqtKmU9b4UUplMqaLmO6ufnzph2/d9q2/XJKGt5pDzylqTHbU0t5KiSA6chStvYIztx5E51OVy5+i1xVGO/U4M3wYySluNEjiMk57lZSdyzkccjA10mrVVe3ZG3dEhTplfnF++JFLQWAlvCjt4JOAo+aufujy9Tpv8ARqZacC4ZUisPpZq7UVKYr7qgGkoSML257LIxyfLPbnUtK6idL6fbE2h25biG2piC26HGNpUMcEqKipRBwRk8EDSaoD0GDdFOnVDC4bEtt105C1KSlYJGPPgdvPWWWpxVJ1ZCvqZoMlB1YMGm1EKWK7d8GbTWZRpcAOLVKWgpYfJSpKS2c4UcqIJwe3fHGu9QRTavd7bdTgsS41KBabbfQFbnnC1uVg8YCVoA9ST8NQJ642MVE+JPOPWN2/vaqFd6nW/UK/49Oqb8SHJSkSlqihbhO0tqKRnH2NuPilJ4xzw04PiCbYCLDrOm3E0QPmBzjXokKku3dX63BgIjvy2oaSoJxvT4WVFIx7oJGD6lBz21Z1DOPXSipfVzp1SIzjENyoqLqy6++6xuceWe61qzyf0A8gNZx642N3Dk7H/t/wD7aG/B8Sx+Q+U2nE0QPmEi+oc5x2+ptAq7Rco8uh+KwD5SELUW1pPYHeQk/A868enEqiPXouPbFIVOfbQV1Ovy1E5B7pZT90KVwPMgEnOsWt9ROnVy1ph6uiVJp8RlSWmEsKSpa1kby4QoZSAlICc9ySfLUxTOrfTSjQhBpMJ+DGSchpiGEgn1PPJ+J10SlUUBTFNr28O/qfp3xMPTNXGXFr+P49Z2raSj6Sdvkdn6cUKHw2uDW1lsKK7Poyj5w2v+Qa05h3HTrw660OrUrxfZY0B0kuo2nKErJ4z25xrce2UFu0aO2rumG1nP/kGm+GVksrDMKPUwFZg1yNLn0EltGuQdGn4tONJ/rhRzVLemx0I3Lm0qQygY5LjRDqR+m7TgHbVYviIqRbK5jTfiO09xMrZjO5A4cT8coKv00CuCaZtqM/LOEpEBhefNaZhS2nk9nWkn8wMH+Wr3aXS6q3DTpVQeXGTFXDcVDcbltq3yONiFAHKR3B3AY1E31b5t66qpSEDLDDxkRV+TjDnKSPhyP0Ou1sdQKnaNIESiR2UvrliTIeeTuLqUgBLePJPcnzOfhpqo1SpSB4c5n0iyKiVCKukgK1RZ9v1RdMqQYTKbHvoZkIeCD6EoJGfhpxWjZzczo2uKuhJkS63GmzG55jhRjKa2eAgOYynftXxnnOktUpDM2rS5caP7O0+8pxDO7PhhRztB9BnA0251OuuhqRUod5096tWhTmXHKWzHWhEdj0yRscI8QZyOc/DQuLLlEXFY67/a+5EJw4UMzWuP37SpTI0UdCaTOEdlElytvtqe2JCygMghJV3wCe2dNG16Db1UplGuedT4QjVKit0YjwUBPtqnlNbwnGN+ADu7+eoej02+qJDotOplcpqKZWosirIUqnpcSy6lvxVtkKBwduMEcYPw0uqBclTkQ6fbUi4GKPSY8v6xQ88yVpadSCoE7fePPAHbJ0uytWVsDaEnfQ36dIYMtNhiGwG2ot16xgtWxCX1Msy0l05lf1LSUS6mltoEyHdpdUlXHvEnYnnPfGutWh02mdUaeirW+1Dpl3Uxtt6H7MlKoTy0+GShOPcUlwA8Y76xqvT69F6hKgJvany65dRbgy1twltqZacSkpVz9lJAT9nnUazR7oqtoz6n9cxnhY8t0MNOMEuu4WFrUFeY93dhWeEnQ1F7MXyItvvfPT/bTpNncBc732228pLe0WrSeqUe3n6Yy7TbdgOQlSjT/HCpYT78p5AGVoSvPfIAH56q/UqO4ldDnGPRFsyoq/DqNGR4TU0JXjcpvA2KT27c+pxqwOW/eNDvW2bgbuKMzW7udVv2MHawpwIKkOpPCgd4ykDGqz1ElyJU6ImVeESvuxfEjeDFhqjJibTyNpAHJz29NHoAGqhVr5det9ufM+EFVJ7NgRbPp068p7WL03nXS83MkOx26SUOJU6iUgrQ5sVsSUA7h7+3ORjGqvX7cqtsTkwawlhuUU7i2zJbeKR+9sJx8jqQtq8qhadOmt0dttubNWjfKWNxQ2nnYkeWSeT6ADWHVKk1XLnmVxURMRDyvaXWUcpSvA3BPoCrkDyB+GnF7cVmLfJt+/um0WbsjTAX5oyejVHdkV+pSUIJUxFRT2z/AOK8oJI+YGTrfJhpMeO3HR9lpAQPkBjWuHQOzlw4lMVLaIeANWlkj/SL91hB+ITlWtkhpOmcbtU55eWXvGmGFVT9znOjRo0eDgNcKSlaClSQpKhgpIyCPTXI7aNSSak9b7BkJZclQmS7MoaCtpJ7yqeongepbOQfh8xrWCQ2llYKDlpY3NqPmPT5jtr6a3Tb5rlOQuKtDNTikuRXl/ZyRgoV6oUOCPz8taW9RLCet2bLrtGgut0rxCJ8HGXKW8e+R5tnuD2xx8g0qhoN2ex09vaaqp2gxjXf394lgpIUDkYHPfTgr16WZKZuutQKjNfqdxU1qD7AuKEJjqARuUXN3vAbPIDvqj7shJCgQoZBHmPhrslLquUoWR8E51VWqtRgWW1uvUHl0gaZNMEDf9+8ZFK6pW5FW3T5khbkFNBaYbc8EkszUtLaVgeikrwSPTSMBTsCdwBxjvq2K8RPCklAPqnGpug2pX7jZlyaTTHpceJ/aFtSUlSvJCCogFWOT3wOcHgHFGrToXKjW2p/E05etZTtO9Qu+hSOttHuhuUo0yKqEXXPDIIDTaUrwnueUnHrqQtq/wCiUVFRDr6nETbi9rca8InxIS0OIcz5Zwse6dTybes2rWrLfcodTsyo03CZD1RlFbY8slJGVc8AAJz641Ra3RpFCqSYbslqW260iRHksfZfaVnaoDy7EY0HHScdmVOQA15eHWHbtafx5Zm/nLBP6iUaqVy0KrJkrzTavKmS2/DP7NlTiS2B+L3EgYHbVY6hVqm12pMVCJdMmtry4kIkQRG9nbKtyUggnf3I8u3x1jbH+Mtuev2D/wBNeSiQrar3ceoxjRKbJTYMo06jck8usC9RnBVt/wB5yrhQzgHk6YXTy1k1u4EomoJpdNxLqCgM7yPsMj1JPGPnrCpNJqlerLNGorJfqD/bPCWE+biz90Af/s41tl0k6eQIVPiJZR4lIgueN46xg1KV2LpH4E9kjTNbiGcdmosT9Bz9pVGkAcbaD9t7xm2TRXaRbyXJbYRPnK9pkJH3CR7qB8EpwNWfXGNc6tVCgKJskk3MNGjRrUqA7aNA0akkPLVXue02q4PbYTiIdVQ2W0vKRuQ8j/Vup++g/wAPLVo0awyhxhYZSwSpuJpbenR6SxU3RbsRNNqSiVuUN9wBp/8AfiOnjn8BwRpXpqtw0h5dJE2o0x6OSFQlrWyts+fu5GfXI76+idVo9MrcFUKqQ25TB5wscpPqD3B+I0rLu6RN1aN4K4zFxw0Ahticrw5TH/pyBz+StLMjDJhiH1/PrCfC2YOE/T8TT1VUmVOXHZrNTlyIqHQVhx9RKAeFEFWdpx54405V9TqNSLBjMW7RXqQpJLDcd0JUGiACVIUCQ8TnO7t3J9NQVw9HFQpSm6XVnae6PswbhbLf5Iko90/njVCrFnXTb4LlXt6YxH/7yykSWFfJxvI0u1KnVst9NtD5H8zStUo3Nr331kzEuKm12iViiXZOmQ01B1qUmaw17QUOIJ4UO6gQfh/LURcFXYmVWIaUHmINMjNw4e/hwpRk7zjsoqJPw41CwY8ipyhGpcaRUJHk1DZU6oD8hx+errT+l1zvKQqsLg26yrn+vO+M+ofust5OfgdbNMU/mNuh9tYPFUqiwF+v50lc/pLcQSpX19PSjupRlLA/nqSoFpXBeDq6kXTEpxV+2rE8HYfg2Dy6r0xp0Wj0Qil5qU1R36u+MH2+uJ8KOg+rcccq/wBrT1olh02nPtTqk6qqz2gA2t1IDbOOwbbHup1tF/8ANbdSPQe/lLwgf8hv0Hv7Rb9Oek8ONTA03EfgUd0hb65AxLqhHm5+Bv0SNPRhhqMwhhhtLbTaQlCEjASB2A131zppKYTvOp5ymYtDRo0aJMQ0aNGpJDRo0aqSGjRo1ckNGjRqSTxkRo0thTEqO3IaVwUOJCgfyOqfU7CoEaI9OpQlUh5AKsQXy2gnHmg5Sf00aNDdVYfELzSsQcjKdaNGTcE6XFn1GWhlt0pUiKpEfxfisoSConTNpVqW7RFH6tpMdlfm6U7ln5qPOjRoPDooW4EJVYlrEyaxoxo0aagYaNGjUkho0aNSSGjRo1Jc/9k=";
const REF_IRON = "data:image/jpeg;base64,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";
const REF_CENT = "data:image/jpeg;base64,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";
const MARTIN_REF = { since: 2017, career: 153, season: 8, onTime: 99, yellows: 14, reds: 1 };
const MARTIN_REF_BADGES = [
  { key: "cent", img: REF_CENT, title: "Centurion", sub: "100+ whistled games" },
  { key: "dot", img: REF_DOT, title: "On the Dot", sub: "Always on time" },
  { key: "iron", img: REF_IRON, title: "Iron Whistle", sub: "1+ red cards shown" },
];
const MARTIN_REF_HISTORY = [
  { season: "Spring 2026", league: "Friday Over 40 · Thursday Coed", games: 8, yellows: 14, reds: 1, current: true },
  { season: "Autumn 2025", league: "Friday Over 40", games: 18, yellows: 31, reds: 1 },
  { season: "Spring 2025", league: "Friday Over 40", games: 17, yellows: 24, reds: 0 },
  { season: "Autumn 2024", league: "Friday Over 40 · Sunday O30", games: 17, yellows: 29, reds: 1 },
  { season: "Spring 2024", league: "Friday Over 40", games: 14, yellows: 19, reds: 0 },
  { season: "Autumn 2023", league: "Friday Over 40", games: 16, yellows: 26, reds: 2 },
  { season: "Spring 2023", league: "Friday Over 40", games: 13, yellows: 18, reds: 0 },
  { season: "Autumn 2022", league: "Friday Over 40", games: 14, yellows: 21, reds: 1 },
  { season: "2017 – 2021", league: "Earlier seasons", games: 36, summary: true },
];

const CLUBS = {
  friedman: { id: "friedman", name: "Friedman FC", founded: 2016, manager: "Jonathan Friedman", city: "New Orleans, LA", crest: FRIEDMAN_LOGO, owner: "Jon Friedman", contact: { name: "Jon Friedman", role: "Club owner", email: "jon@friedmanfc.com", phone: "(504) 555-0147" } },
};
const TEAM_CLUB = {
  "Friedman FC": "friedman",
};
function clubIdOf(teamName) { return TEAM_CLUB[teamName] || teamName; }
function clubOf(teamName) {
  const id = TEAM_CLUB[teamName];
  if (id && CLUBS[id]) return { ...CLUBS[id], solo: false };
  return { id: teamName, name: teamName, solo: true };
}
function clubTeams(clubId) {
  const out = [];
  DIVISIONS.forEach((d) => d.teams.forEach((t) => {
    if (clubIdOf(t) === clubId) out.push({ team: t, divId: d.id, divLabel: d.label });
  }));
  return out;
}
function divOfTeam(teamName) { return DIVISIONS.find((d) => d.teams.includes(teamName)) || DIVISIONS[0]; }
function withinClubLabel(teamName) {
  const c = clubOf(teamName);
  if (c.solo) return "";
  const rest = teamName.replace(c.name, "").trim();
  return rest ? `${rest} side` : "First team";
}

const NAME_POOL = [
  "Marcus T.", "Renée B.", "Diego H.", "Aisha K.", "Cole P.", "Mateo R.",
  "Jasmine W.", "Liam O.", "Sofia G.", "Andre D.", "Priya N.", "Beau L.",
  "Camille F.", "Theo M.", "Nadia S.", "Quentin V.", "Lola C.", "Rafael A.",
  "Imani J.", "Sven E.", "Tariq B.", "Yuki H.", "Gabriela M.", "Owen K.",
];
const FREE_AGENTS = ["Jordan M.", "Pilar V.", "Hugo L.", "Dani O.", "Sam W."];
function chatMeta(url) {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes("groupme.com")) return { app: "GroupMe" };
  if (u.includes("whatsapp.com") || u.includes("wa.me")) return { app: "WhatsApp" };
  if (u.includes("t.me") || u.includes("telegram")) return { app: "Telegram" };
  if (u.includes("signal.")) return { app: "Signal" };
  if (u.includes("discord")) return { app: "Discord" };
  if (u.includes("messenger.com") || u.includes("m.me")) return { app: "Messenger" };
  return { app: "Group chat" };
}
function payMeta(url) {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes("venmo")) return { app: "Venmo" };
  if (u.includes("cash.app") || u.includes("cashapp")) return { app: "Cash App" };
  if (u.includes("paypal")) return { app: "PayPal" };
  if (u.includes("zelle")) return { app: "Zelle" };
  return { app: "Payment" };
}
function contactKind(v) {
  const t = (v || "").trim();
  if (t.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? "email" : null;
  const digits = t.replace(/[^0-9]/g, "");
  return digits.length >= 7 ? "phone" : null;
}
function useKeyboardInset() {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const on = () => {
      const i = Math.max(0, (window.innerHeight || vv.height) - vv.height - vv.offsetTop);
      setInset(i > 90 ? i : 0);
    };
    vv.addEventListener("resize", on);
    vv.addEventListener("scroll", on);
    on();
    return () => { vv.removeEventListener("resize", on); vv.removeEventListener("scroll", on); };
  }, []);
  return inset;
}
function focusScroll(e) {
  try {
    const t = e.target;
    setTimeout(() => { try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (_) {} }, 140);
  } catch (_) {}
}
function sheetMount(node) {
  if (!node) return;
  try {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      try { node.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (_) {}
    }));
  } catch (_) {}
}
function CloseX() {
  return (
    <button type="button" aria-label="Close" className="ccs-tap" style={{ position: "fixed", top: 14, right: 14, zIndex: 120,
      width: 38, height: 38, borderRadius: 19, border: "none", cursor: "pointer", background: "rgba(255,255,255,0.94)",
      display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>
      <X size={20} color={C.ink} />
    </button>
  );
}
const POS = ["DEF", "MID", "FWD"];
const ROSTERS = {
  "Friedman FC": [
    "Jonathan Friedman", "Martin", "Aaron Zagory", "Abdurrahman Korkmaz", "Adam Hill",
    "Ari Chalew", "Eric Lonseth", "Fadi Malkawi", "Graham Bosworth", "Jimmy Miller",
    "Jonathan Tabak", "Joost Morsink", "Moath Hammad", "Nathan Fennell", "Ned McGowan",
    "Nick Mastagni", "Patrick Jackson", "Scott Teesdale", "Stephen Smith", "Steven Miles",
    "Tom Trouve", "William Bolanos",
  ],
};
const clampScore = (n) => Math.max(0, Math.min(30, parseInt(n, 10) || 0));

/* --- deterministic helpers -------------------------------------------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function roundRobin(n) {
  const rounds = [];
  let rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
  for (let r = 0; r < n - 1; r++) {
    const line = [0, ...rest]; const games = [];
    for (let i = 0; i < n / 2; i++) {
      let h = line[i], a = line[n - 1 - i];
      if (r % 2 === 1) [h, a] = [a, h];
      games.push([h, a]);
    }
    rounds.push(games);
    rest = [rest[rest.length - 1], ...rest.slice(0, rest.length - 1)];
  }
  return rounds;
}
function addDays(iso, days) {
  const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function buildFixtures(div) {
  if (div.realFixtures) {
    return div.realFixtures.map((f, i) => ({
      id: `${div.id}-${i}`, round: f.r, date: f.date, time: f.time, field: f.field || "Pan-American Stadium",
      home: f.h, away: f.a,
      homeScore: f.hs == null ? null : f.hs, awayScore: f.as == null ? null : f.as,
      played: f.hs != null,
    }));
  }
  const rounds = roundRobin(div.teams.length);
  const rng = mulberry32(div.seed);
  const playedRounds = Math.ceil(rounds.length * 0.55);
  const out = []; let id = 0;
  rounds.forEach((games, ri) => {
    games.forEach(([h, a], gi) => {
      const played = ri < playedRounds;
      let hs = null, as = null;
      if (played) { hs = Math.floor(rng() * (div.goalsHi + 1)); as = Math.floor(rng() * (div.goalsHi + 1)); }
      out.push({
        id: `${div.id}-${id++}`, round: ri + 1, date: addDays(div.start, ri * 7),
        time: div.times[gi % div.times.length], field: VENUES[(ri + gi) % VENUES.length].name,
        home: div.teams[h], away: div.teams[a], homeScore: hs, awayScore: as, played,
      });
    });
  });
  return out;
}

/* --- standings: derived purely from results --------------------------------- */
function computeStandings(teams, fixtures) {
  const t = {};
  teams.forEach((n) => (t[n] = { team: n, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0 }));
  fixtures.filter((f) => f.played && f.homeScore != null && f.awayScore != null).forEach((f) => {
    const h = t[f.home], a = t[f.away];
    h.P++; a.P++; h.GF += f.homeScore; h.GA += f.awayScore; a.GF += f.awayScore; a.GA += f.homeScore;
    if (f.homeScore > f.awayScore) { h.W++; a.L++; }
    else if (f.homeScore < f.awayScore) { a.W++; h.L++; }
    else { h.D++; a.D++; }
  });
  const rows = Object.values(t).map((r) => ({ ...r, GD: r.GF - r.GA, Pts: r.W * 3 + r.D }));
  rows.sort((x, y) => y.Pts - x.Pts || y.GD - x.GD || y.GF - x.GF || y.W - x.W || x.team.localeCompare(y.team));
  return rows.map((r, i) => ({ ...r, pos: i + 1 }));
}
function standingsFor(div, fixtures) {
  if (div && div.realStandings) {
    // Use the league's published table verbatim, preserving its displayed order.
    return div.realStandings.map((r, i) => ({
      team: r.team, P: r.P != null ? r.P : r.W + r.D + r.L, W: r.W, D: r.D, L: r.L,
      GF: r.GF, GA: r.GA, GD: r.GF - r.GA, Pts: r.Pts != null ? r.Pts : r.W * 3 + r.D, pos: i + 1,
    }));
  }
  return computeStandings(div.teams, fixtures);
}
function teamForm(team, fixtures) {
  return fixtures.filter((f) => f.played && (f.home === team || f.away === team))
    .sort((a, b) => a.round - b.round).slice(-5).map((f) => {
      const gf = f.home === team ? f.homeScore : f.awayScore;
      const ga = f.home === team ? f.awayScore : f.homeScore;
      return gf > ga ? "W" : gf < ga ? "L" : "D";
    });
}
function fmtDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US",
    { weekday: "short", month: "short", day: "numeric" });
}

/* --- roster, availability, goal events -------------------------------------- */
function rosterFor(team, size, extras = []) {
  const players = [{ id: "you", name: "You", pos: "MID", you: true }];
  const real = ROSTERS[team];
  if (real) {
    real.forEach((nm, i) => players.push({ id: "p" + i, you: false, name: nm,
      pos: i === 0 ? "GK" : POS[(i - 1) % POS.length] }));
  } else {
    const start = hashStr(team) % NAME_POOL.length;
    for (let i = 0; i < size - 1; i++) {
      players.push({
        id: "p" + i, you: false,
        name: NAME_POOL[(start + i) % NAME_POOL.length],
        pos: i === 0 ? "GK" : POS[(i - 1) % POS.length],
      });
    }
  }
  extras.forEach((x, i) => {
    const nm = typeof x === "string" ? x : x.name;
    const via = typeof x === "string" ? "invite" : (x.via || "invite");
    players.push({ id: "x" + i, you: false, name: nm, pos: POS[i % POS.length], added: true,
      invited: via !== "application", joined: via === "application",
      contact: typeof x === "string" ? "" : (x.contact || ""), ctype: typeof x === "string" ? "" : (x.type || "") });
  });
  return players;
}
function defaultStatuses(roster, min) {
  const map = { you: "none" };
  const others = roster.filter((p) => !p.you);
  others.forEach((p, i) => {
    map[p.id] = i < min - 1 ? "in" : i < min + 1 ? "maybe" : i < min + 3 ? "out" : "none";
  });
  return map;
}
// Shared squad resolver so Who's In and Match Centre never disagree.
function squadCounts(team, div, rsvp, extras = []) {
  const roster = rosterFor(team, div.min + 5, extras);
  const defaults = defaultStatuses(roster, div.min);
  const statusOf = (pid) => rsvp[`${team}:${pid}`] ?? defaults[pid];
  const counts = { in: 0, maybe: 0, out: 0, none: 0 };
  roster.forEach((p) => { counts[statusOf(p.id)]++; });
  return { roster, statusOf, counts };
}
// Goal events derived from the scoreline (a prototype inversion of the real
// model, where the scoreline would instead be derived from stored events).
function matchGoals(match, div, goalsStore) {
  if (goalsStore && Object.prototype.hasOwnProperty.call(goalsStore, match.id)) {
    const list = goalsStore[match.id];
    const map = (t) => list.filter((g) => g.team === t)
      .map((g) => ({ name: g.player || "Unknown", you: g.you, minute: g.minute, unattributed: !g.player })).sort((a, b) => (a.minute == null ? 1e9 : a.minute) - (b.minute == null ? 1e9 : b.minute));
    return { home: map("home"), away: map("away") };
  }
  const pick = (team) => rosterFor(team, div.min + 5).filter((p) => p.pos !== "GK");
  const rng = mulberry32(hashStr(match.id) ^ ((match.homeScore + 1) * 733) ^ ((match.awayScore + 1) * 131));
  const gen = (roster, n) => {
    const g = [];
    for (let i = 0; i < n; i++) {
      const s = roster[Math.floor(rng() * roster.length)] || { name: "—", you: false };
      g.push({ name: s.name, you: s.you, minute: 1 + Math.floor(rng() * div.len) });
    }
    return g.sort((a, b) => a.minute - b.minute);
  };
  return { home: gen(pick(match.home), match.homeScore || 0), away: gen(pick(match.away), match.awayScore || 0) };
}
// Cards are STORED events (no score to derive them from). Seed a realistic
// baseline for played matches; the referee adds/removes from there.
function seedCards(match, div) {
  const rng = mulberry32(hashStr(match.id + "card"));
  const hp = rosterFor(match.home, div.min + 5);
  const ap = rosterFor(match.away, div.min + 5);
  const n = rng() < 0.35 ? 0 : rng() < 0.82 ? 1 : 2;
  const out = [];
  for (let i = 0; i < n; i++) {
    const home = rng() < 0.5;
    const r = home ? hp : ap;
    const pl = r[Math.floor(rng() * r.length)];
    out.push({ id: `${match.id}-sc${i}`, team: home ? "home" : "away",
      player: pl.name, you: pl.you, color: rng() < 0.85 ? "Y" : "R",
      minute: 1 + Math.floor(rng() * div.len) });
  }
  return out;
}

const REFEREES = ["You", "Marco D.", "Renata P.", "Cliff B."];
const REF_POOL = ["You", "Marco D.", "Renata P.", "Cliff B.", "Tasha L.", "Owen R."];
const DEPUTY_LABEL = "Deputy";
const ASSOC_RIGHTS = [
  { key: "createLeagues", label: "Create leagues", desc: "Set up new competitions." },
  { key: "deleteLeagues", label: "Delete leagues", desc: "Remove a league." },
  { key: "approveClaims", label: "Approve position claims", desc: "Accept or decline manager / owner claims." },
  { key: "manageReferees", label: "Assign referees", desc: "Add and assign officials." },
  { key: "manageVenues", label: "Manage venues", desc: "Add places and set a game\u2019s venue." },
  { key: "inviteLeagueManagers", label: "Appoint league managers", desc: "Invite people to run leagues." },
  { key: "deleteClubs", label: "Delete clubs", desc: "Remove a club." },
  { key: "deleteTeams", label: "Delete teams", desc: "Remove a team." },
];
function refStats(name) {
  const r = mulberry32(hashStr(name + "whistle"));
  const career = 45 + Math.floor(r() * 175);
  const season = 6 + Math.floor(r() * 13);
  const yellows = Math.floor(season * (1.1 + r() * 1.7));
  const reds = Math.floor(r() * 3);
  const onTime = 91 + Math.floor(r() * 9);
  return { career, season, yellows, reds, onTime };
}
function refLevel(career) { return career > 175 ? "State" : career > 115 ? "Regional" : career > 60 ? "District" : "Local"; }
function refSince(name) { return 2014 + (hashStr(name + "yr") % 11); }
// Ref assignments are a shared store: the admin sets them, the referee reads them.
function seedAssignments(div, fixtures) {
  const a = {};
  const total = Math.max(...fixtures.map((f) => f.round));
  const unplayed = fixtures.filter((f) => !f.played).map((f) => f.round);
  const currentRound = unplayed.length ? Math.min(...unplayed) : total;
  const others = REFEREES.slice(1);
  const inR = (n) => fixtures.filter((f) => f.round === n);
  inR(currentRound).forEach((f, i) => {
    if (i < 2) a[f.id] = { ref: "You", status: "accepted", origin: "direct" };
    else if (i === 2) { /* leave unassigned for the admin to handle */ }
    else a[f.id] = { ref: others[i % others.length], status: "accepted", origin: "direct" };
  });
  inR(currentRound + 1).forEach((f, i) => {
    if (i === 0) a[f.id] = { ref: "You", status: "offered", origin: "offer" };
    else if (i === 1) { /* unassigned */ }
    else a[f.id] = { ref: others[i % others.length], status: "accepted", origin: "direct" };
  });
  [...new Set(fixtures.filter((f) => f.played).map((f) => f.round))].sort((x, y) => y - x).slice(0, 3)
    .forEach((r) => inR(r).forEach((f, i) => {
      a[f.id] = i < 2 ? { ref: "You", status: "accepted", origin: "direct" }
        : { ref: others[i % others.length], status: "accepted", origin: "direct" };
    }));
  return a;
}

/* --- small bits ------------------------------------------------------------- */
function FormPill({ r }) {
  const s = {
    W: { background: C.win, color: "#fff" },
    D: { background: C.draw, color: "#fff" },
    L: { background: C.loss, color: "#fff" },
  };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 17, height: 17, borderRadius: 3, fontSize: 10, fontWeight: 700, fontFamily: F.body,
      letterSpacing: 0, ...(s[r] || { background: C.line, color: C.inkSoft }) }}>{r}</span>
  );
}
function StatusDot({ status }) {
  const base = { width: 8, height: 8, borderRadius: 9, flexShrink: 0, display: "inline-block" };
  const m = {
    in: { background: C.win },
    maybe: { background: C.draw },
    out: { background: "transparent", border: `1.5px solid ${C.inkFaint}` },
    none: { background: "transparent", border: `1.5px solid ${C.cut}` },
  };
  return <span style={{ ...base, ...m[status] }} />;
}
function RoleBadge({ kind }) {
  // kind: "C" (captain) or "M" (manager)
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 16, height: 16, borderRadius: 4, fontSize: 9.5, fontWeight: 800, lineHeight: 1,
      fontFamily: F.body, border: `1px solid ${C.inkFaint}`, color: C.inkSoft,
      background: "#fff", flexShrink: 0 }}>{kind}</span>
  );
}
const STATUS_LABEL = { in: "In", maybe: "Maybe", out: "Out", none: "No reply" };
const STATUS_COLOR = { in: C.win, maybe: C.draw, out: C.inkSoft, none: C.inkFaint };
const STATUS_RANK = { in: 0, maybe: 1, none: 2, out: 3 };

export default function CrescentCityLeague() {
  useEffect(() => {
    try {
      const id = "ccs-fonts";
      if (typeof document !== "undefined" && !document.getElementById(id)) {
        const l = document.createElement("link");
        l.id = id; l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap";
        document.head.appendChild(l);
      }
    } catch (e) { /* font is non-essential; never let it break the app */ }
  }, []);

  const [divId, setDivId] = useState("fo40");
  const [tab, setTab] = useState("home");
  const [myTeam, setMyTeam] = useState("Friedman FC");
  const [editing, setEditing] = useState(null);
  const [divOpen, setDivOpen] = useState(false);
  const [rsvp, setRsvp] = useState({});
  const [invited, setInvited] = useState({});
  const [selMatch, setSelMatch] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [role, setRole] = useState("player");
  const [refState, setRefState] = useState({});
  const [selTeam, setSelTeam] = useState(null);
  const [teamRoles, setTeamRoles] = useState({ "Friedman FC": { managers: ["You"], captains: [] } });
  const [clubOwners, setClubOwners] = useState({ friedman: ["Jon Friedman"] });
  const [claims, setClaims] = useState([{ id: "c1", kind: "team", target: "Jerusalem FC", role: "manager", name: "Diego M.", contact: "diego@nola.com" }]);
  const [teamChat, setTeamChat] = useState({ "Friedman FC": "https://groupme.com/join_group/98035671/eF87BdFx" });
  const [myTeams, setMyTeams] = useState(["Friedman FC"]);
  const [selClub, setSelClub] = useState(null);
  const [extraPlayers, setExtraPlayers] = useState({});
  const [playerFlags, setPlayerFlags] = useState({});
  const [teamPay, setTeamPay] = useState({});
  const [profile, setProfile] = useState({ name: "Martin Reiser", pos: "FWD", country: "", favTeam: "Boca Juniors", photo: M_PHOTO, dob: "1986-02-18", foot: "L", team: "Friedman FC", email: "martin.reiser@friedmanfc.com", phone: "(504) 555-0192" });
  const [clubMeta, setClubMeta] = useState({});
  const [applications, setApplications] = useState({
    "Friedman FC": [
      { id: "a1", name: "Marco Ruiz", pos: "FWD", note: "Sunday-league striker, wants Friday games", contact: "marco.ruiz@example.com", ctype: "email", status: "pending", fromFreeAgent: true },
      { id: "a2", name: "Tré Anderson", pos: "DEF", note: "New to NOLA — plays CB/RB", contact: "(504) 555-0177", ctype: "phone", status: "pending" },
    ],
    friedman: [
      { id: "c1", name: "Diego Marchetti", pos: "MID", note: "Looking for a club — open to any side", contact: "d.marchetti@example.com", ctype: "email", pref: "Any team", status: "pending" },
    ],
  });
  const [freeAgent, setFreeAgent] = useState({ active: false, note: "", leagues: [] });
  const [following, setFollowing] = useState(["Jerusalem FC", "Dareelis Nola"]);
  const [createdLeagues, setCreatedLeagues] = useState([]);
  const [refScreen, setRefScreen] = useState("home");
  const [leagueRefs, setLeagueRefs] = useState({ fo40: ["You", "Renata P.", "Cliff B."], tco30: ["You"] });
  const [refApps, setRefApps] = useState({ fo40: [{ name: "Tasha L." }, { name: "Owen R." }] });
  const [gameRefs, setGameRefs] = useState({});
  const [venues, setVenues] = useState(VENUES);
  const [gameVenues, setGameVenues] = useState({});
  const venueOf = (name) => venues.find((v) => v.name === name) || (name ? { name } : null);
  const matchVenue = (m) => (m ? venueOf((gameVenues && gameVenues[m.id]) || m.field) : null);
  const [roles, setRoles] = useState({ associationManager: true, referee: true });
  const [leagueManagers, setLeagueManagers] = useState({});
  const [lmInvites, setLmInvites] = useState({});
  const [assocScope, setAssocScope] = useState("owner");
  const [deputies, setDeputies] = useState([{ id: "d1", name: "Renata P.", contact: "renata@ccs.org", rights: { createLeagues: true, approveClaims: true, manageReferees: true } }]);
  const [activeRights, setActiveRights] = useState(null);
  const [activeDeputyName, setActiveDeputyName] = useState("");
  const [showRoles, setShowRoles] = useState(false);
  const youRoles = useMemo(() => ({
    associationManager: roles.associationManager,
    leagueManager: Object.keys(leagueManagers).filter((id) => (leagueManagers[id] || []).includes("You")),
    clubOwner: Object.keys(clubOwners).filter((id) => (clubOwners[id] || []).includes("You")),
    teamManager: Object.keys(teamRoles).filter((t) => ((teamRoles[t] || {}).managers || []).includes("You")),
    captain: Object.keys(teamRoles).filter((t) => ((teamRoles[t] || {}).captains || []).includes("You")),
    referee: roles.referee,
  }), [roles, teamRoles, leagueManagers, clubOwners]);
  const submitClaim = (c) => setClaims((p) => (p.some((x) => x.you && x.kind === c.kind && x.target === c.target) ? p : [...p, { id: "c" + Date.now(), you: true, name: "You", ...c }]));
  const withdrawClaim = (id) => setClaims((p) => p.filter((x) => x.id !== id));
  const approveClaim = (c) => {
    if (c.kind === "team") setTeamRoles((p) => { const cur = p[c.target] || { managers: [], captains: [] }; return { ...p, [c.target]: { ...cur, managers: [...(cur.managers || []), c.name] } }; });
    else if (c.kind === "club") setClubOwners((p) => ({ ...p, [c.target]: [...(p[c.target] || []), c.name] }));
    else if (c.kind === "league") setLeagueManagers((p) => ({ ...p, [c.target]: [...(p[c.target] || []), c.name] }));
    setClaims((p) => p.filter((x) => x.id !== c.id));
  };
  const declineClaim = (c) => setClaims((p) => p.filter((x) => x.id !== c.id));
  const openTeamProfile = (team) => { const cid = clubIdOf(team); if (CLUBS[cid]) { setSelTeam(null); setSelClub(cid); } else { setSelClub(null); setSelTeam(team); } };
  const toggleFollow = (team) => setFollowing((f) => f.includes(team) ? f.filter((t) => t !== team) : [...f, team]);
  const [selPlayer, setSelPlayer] = useState(null);
  const openPlayer = (player, team) => setSelPlayer({ name: player.name, pos: player.pos, you: !!player.you, _team: team });

  const [fixturesByDiv, setFixturesByDiv] = useState(() => {
    const o = {}; DIVISIONS.forEach((d) => (o[d.id] = buildFixtures(d))); return o;
  });
  const [cards, setCards] = useState(() => {
    const o = {};
    DIVISIONS.forEach((d) => {
      buildFixtures(d).forEach((f) => { if (f.played) { const c = seedCards(f, d); if (c.length) o[f.id] = c; } });
    });
    return o;
  });
  const addCard = (mid, c) => setCards((p) => ({ ...p, [mid]: [...(p[mid] || []), { ...c, id: "c" + Math.random().toString(36).slice(2, 8) }] }));
  const removeCard = (mid, id) => setCards((p) => ({ ...p, [mid]: (p[mid] || []).filter((c) => c.id !== id) }));

  // Goals entered live by a ref are STORED events (with real scorers).
  const [goalsStore, setGoalsStore] = useState({});
  const [selLive, setSelLive] = useState(null);
  const [assignments, setAssignments] = useState(() => { let a = {}; DIVISIONS.forEach((d) => { a = { ...a, ...seedAssignments(d, buildFixtures(d)) }; }); return a; });
  const addGoal = (mid, g) => setGoalsStore((p) => ({ ...p, [mid]: [...(p[mid] || []), { ...g, id: "g" + Math.random().toString(36).slice(2, 7) }] }));
  const removeGoal = (mid, id) => setGoalsStore((p) => ({ ...p, [mid]: (p[mid] || []).filter((x) => x.id !== id) }));
  const updateGoal = (mid, id, patch) => setGoalsStore((p) => ({ ...p, [mid]: (p[mid] || []).map((g) => (g.id === id ? { ...g, ...patch } : g)) }));

  // Keep each fixture's scoreline in sync with its stored goal events.
  useEffect(() => {
    setFixturesByDiv((prev) => {
      let changed = false; const next = { ...prev };
      Object.entries(goalsStore).forEach(([mid, gl]) => {
        const did = mid.split("-")[0]; const arr = next[did]; if (!arr) return;
        const idx = arr.findIndex((f) => f.id === mid); if (idx < 0) return;
        const home = gl.filter((x) => x.team === "home").length;
        const away = gl.filter((x) => x.team === "away").length;
        const f = arr[idx];
        if (f.homeScore !== home || f.awayScore !== away || !f.played) {
          next[did] = arr.map((x, i) => i === idx ? { ...x, homeScore: home, awayScore: away, played: true } : x);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [goalsStore]);

  const switchTeam = (team) => { setMyTeam(team); setDivId(divOfTeam(team).id); setSelClub(null); setSelTeam(null); };
  const toggleMyTeam = (team) => {
    const has = myTeams.includes(team);
    if (has) {
      const next = myTeams.filter((t) => t !== team);
      setMyTeams(next);
      if (myTeam === team) { const fb = next[0] || null; setMyTeam(fb); if (fb) setDivId(divOfTeam(fb).id); }
    } else {
      setMyTeams([...myTeams, team]); setMyTeam(team); setDivId(divOfTeam(team).id);
    }
  };
  const openClubOf = (team) => {
    const c = clubOf(team);
    if (c.solo || clubTeams(c.id).length <= 1) setSelTeam(team);
    else setSelClub(c.id);
  };
  const div = DIVISIONS.find((d) => d.id === divId);
  const fixtures = fixturesByDiv[divId];
  const standings = useMemo(() => standingsFor(div, fixtures), [div, fixtures]);

  const state = useMemo(() => {
    const totalRounds = Math.max(...fixtures.map((f) => f.round));
    const unplayed = fixtures.filter((f) => !f.played).map((f) => f.round);
    const currentRound = unplayed.length ? Math.min(...unplayed) : totalRounds;
    const goals = fixtures.reduce((s, f) => s + (f.played ? f.homeScore + f.awayScore : 0), 0);
    const playedCount = fixtures.filter((f) => f.played).length;
    return { totalRounds, currentRound, goals, playedCount };
  }, [fixtures]);

  const playoffCut = 4;

  function applyScore(divOfId, id, h, a) {
    setFixturesByDiv((prev) => ({
      ...prev,
      [divOfId]: prev[divOfId].map((f) =>
        f.id === id ? { ...f, homeScore: clampScore(h), awayScore: clampScore(a), played: true } : f),
    }));
  }
  function saveScore() {
    if (!editing) return;
    applyScore(divId, editing.id, editing.h, editing.a);
    setEditing(null);
  }
  function findMatch(id) {
    for (const d of DIVISIONS) {
      const fx = fixturesByDiv[d.id].find((f) => f.id === id);
      if (fx) return { match: fx, mdiv: d };
    }
    return null;
  }

  const rounds = useMemo(() => {
    const m = {};
    fixtures.forEach((f) => { (m[f.round] ||= []).push(f); });
    return Object.entries(m).map(([r, fx]) => ({ round: +r, date: fx[0].date, fx }))
      .sort((a, b) => a.round - b.round);
  }, [fixtures]);

  const found = selMatch ? findMatch(selMatch) : null;
  const live = selLive ? findMatch(selLive) : null;

  return (
    <div style={{ minHeight: "100vh", fontFamily: F.body, color: C.ink, background: C.paper }}>
      <style>{`
        @keyframes ccsUp { from { opacity:0; transform: translateY(5px) } to { opacity:1; transform:none } }
        .ccs-up { animation: ccsUp .42s cubic-bezier(.2,.7,.3,1) both }
        .ccs-row:hover { background: #FBFAF8 !important }
        .ccs-tap { transition: opacity .15s ease, color .15s ease, border-color .15s ease, background .15s ease }
        .ccs-tap:active { opacity: .6 }
        .ccs-clubcard { transition: border-color .16s ease, box-shadow .22s ease, transform .16s ease }
        .ccs-clubcard:hover { border-color: #D4D4D8 !important; box-shadow: 0 10px 26px rgba(0,0,0,.08); transform: translateY(-1px) }
        .ccs-clubcard:active { transform: translateY(0) scale(.996) }
        .ccs-clubcard:hover .ccs-clubarrow { background: #0A0A0A; border-color: #0A0A0A }
        .ccs-clubcard:hover .ccs-clubarrow svg { color: #fff !important }
        .ccs-score:hover { color: ${C.accent} !important }
        .ccs-time:hover { color: ${C.accent} !important }
        input.ccs-num::-webkit-outer-spin-button, input.ccs-num::-webkit-inner-spin-button { -webkit-appearance:none; margin:0 }
        .ccs-in { font-size:16px !important; -webkit-appearance:none; appearance:none; transition:border-color .15s ease }
        .ccs-in:focus { border-color:${C.ink} !important }
        .ccs-seg { transition:background .15s ease, color .15s ease, border-color .15s ease }
        @media (prefers-reduced-motion: reduce){ .ccs-up{ animation:none } }
      `}</style>

      <div className="mx-auto" style={{ maxWidth: 600, padding: "40px 22px 56px" }}>
        {/* masthead — compact */}
        <div className="ccs-up flex items-center" style={{ gap: 9 }}>
          <span style={{ fontSize: 15, color: C.accent, lineHeight: 1 }}>⚜</span>
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 13.5, letterSpacing: 1.5,
            textTransform: "uppercase", color: C.ink }}>Crescent City Soccer</span>
          <span style={{ marginLeft: "auto", fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
            textTransform: "uppercase" }}>Spring 2026</span>
        </div>

        <div style={{ height: 1, background: C.line, margin: "16px 0 14px" }} />

        {live ? (
          <LiveRefView match={live.match} div={live.mdiv} goalsStore={goalsStore}
            cards={cards[live.match.id] || []}
            addGoal={(g) => addGoal(live.match.id, g)} removeGoal={(id) => removeGoal(live.match.id, id)} updateGoal={(id, patch) => updateGoal(live.match.id, id, patch)}
            addCard={(c) => addCard(live.match.id, c)} removeCard={(id) => removeCard(live.match.id, id)}
            onBack={() => setSelLive(null)} />
        ) : selPlayer ? (
          <PublicProfileView player={selPlayer} team={selPlayer._team} fixturesByDiv={fixturesByDiv}
            goalsStore={goalsStore} cardsByMatch={cards} profile={profile}
            onBack={() => setSelPlayer(null)} onOpen={(id) => { setSelPlayer(null); setSelMatch(id); }} />
        ) : found ? (
          <MatchCentre match={found.match} div={found.mdiv} myTeam={myTeam} rsvp={rsvp} venue={matchVenue(found.match)}
            applyScore={applyScore} onBack={() => setSelMatch(null)}
            goToWho={() => { setSelMatch(null); setTab("who"); }}
            goalsStore={goalsStore}
            cards={cards[found.match.id] || []}
            onAddCard={(c) => addCard(found.match.id, c)}
            onRemoveCard={(id) => removeCard(found.match.id, id)} onPlayer={openPlayer} />
        ) : role === "ref" ? (
          refScreen === "profile" ? (
            <RefProfileView fixturesByDiv={fixturesByDiv} assignments={assignments}
              leagueRefs={leagueRefs} refApps={refApps} setRefApps={setRefApps} createdLeagues={createdLeagues} profile={profile}
              onBack={() => setRefScreen("home")} onExit={() => { setRefScreen("home"); setRole("player"); }} />
          ) : (
            <RefView fixturesByDiv={fixturesByDiv} myTeam={myTeam}
              refState={refState} setRefState={setRefState} onOpen={setSelMatch}
              onExit={() => setRole("player")} onLive={setSelLive}
              assignments={assignments} setAssignments={setAssignments}
              onProfile={() => setRefScreen("profile")} profile={profile} />
          )
        ) : role === "admin" ? (
          <AdminView fixturesByDiv={fixturesByDiv} cardsByMatch={cards}
            assignments={assignments} setAssignments={setAssignments}
            myTeam={myTeam} onOpen={setSelMatch} onExit={() => setRole("player")} />
        ) : role === "assoc" ? (
          <AssociationView createdLeagues={createdLeagues} setCreatedLeagues={setCreatedLeagues}
            fixturesByDiv={fixturesByDiv} leagueRefs={leagueRefs} setLeagueRefs={setLeagueRefs}
            refApps={refApps} setRefApps={setRefApps} gameRefs={gameRefs} setGameRefs={setGameRefs}
            venues={venues} setVenues={setVenues} gameVenues={gameVenues} setGameVenues={setGameVenues}
            scope={assocScope} leagueManagerIds={youRoles.leagueManager} claims={claims} approveClaim={approveClaim} declineClaim={declineClaim}
            deputies={deputies} setDeputies={setDeputies} rights={activeRights || {}} deputyName={activeDeputyName}
            onActAsDeputy={(d) => { setActiveRights(d.rights || {}); setActiveDeputyName(d.name); setAssocScope("deputy"); }}
            onBackToOwner={() => setAssocScope("owner")}
            onExit={() => { setRole("player"); setAssocScope("owner"); }} />
        ) : showRoles ? (
          <RolesHub roles={youRoles} leagueManagers={leagueManagers} lmInvites={lmInvites} setLmInvites={setLmInvites}
            onAssoc={() => { setAssocScope("owner"); setShowRoles(false); setRole("assoc"); }}
            onLeague={() => { setAssocScope("league"); setShowRoles(false); setRole("assoc"); }}
            onClub={(id) => { setShowRoles(false); setSelClub(id); }}
            onTeam={(t) => { setShowRoles(false); setSelTeam(t); }}
            onRef={() => { setShowRoles(false); setRole("ref"); }}
            onProfile={() => { setShowRoles(false); setShowProfile(true); }}
            onBack={() => setShowRoles(false)} />
        ) : selTeam ? (
          <TeamView teamName={selTeam} fixturesByDiv={fixturesByDiv}
            onOpen={setSelMatch} onBack={() => setSelTeam(null)}
            isMine={myTeams.includes(selTeam)} activeTeam={myTeam}
            goToWho={() => { switchTeam(selTeam); setTab("who"); }} toggleMyTeam={toggleMyTeam}
            onOpenClub={(id) => { setSelTeam(null); setSelClub(id); }}
            teamRoles={teamRoles} setTeamRoles={setTeamRoles} clubOwnerIds={youRoles.clubOwner} claims={claims} submitClaim={submitClaim} withdrawClaim={withdrawClaim} teamChat={teamChat} setTeamChat={setTeamChat} extraPlayers={extraPlayers} setExtraPlayers={setExtraPlayers}
            playerFlags={playerFlags} setPlayerFlags={setPlayerFlags} teamPay={teamPay} setTeamPay={setTeamPay} onPlayer={openPlayer} applications={applications} setApplications={setApplications} freeAgent={freeAgent} profile={profile} following={following} toggleFollow={toggleFollow} />
        ) : selClub ? (
          <ClubView clubId={selClub} fixturesByDiv={fixturesByDiv} myTeams={myTeams} activeTeam={myTeam}
            onOpenTeam={(t) => setSelTeam(t)} onBack={() => setSelClub(null)} toggleMyTeam={toggleMyTeam}
            clubMeta={clubMeta} setClubMeta={setClubMeta} applications={applications} setApplications={setApplications} profile={profile} setExtraPlayers={setExtraPlayers} following={following} clubOwners={clubOwners} claims={claims} submitClaim={submitClaim} withdrawClaim={withdrawClaim} />
        ) : showProfile && myTeam ? (
          <ProfileView myTeam={myTeam} myTeams={myTeams} onOpenTeam={openTeamProfile} onFindClub={() => { setShowProfile(false); setTab("home"); }}
            fixturesByDiv={fixturesByDiv} goalsStore={goalsStore}
            cardsByMatch={cards} profile={profile} setProfile={setProfile} freeAgent={freeAgent} setFreeAgent={setFreeAgent} onRoles={() => setShowRoles(true)}
            onBack={() => setShowProfile(false)} onOpen={setSelMatch} />
        ) : (
          <>
            {/* division selector (hidden on Who's In) */}
            {(tab === "table" || tab === "fixtures") && (
              <div style={{ position: "relative", zIndex: 30 }} className="ccs-up">
                <button onClick={() => setDivOpen((o) => !o)} className="ccs-tap flex items-center gap-2"
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: C.ink }}>
                  <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 19 }}>{div.label}</span>
                  <ChevronDown size={17} color={C.inkFaint}
                    style={{ transform: divOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
                </button>
                {divOpen && (
                  <div style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, minWidth: 240,
                    background: C.paper, borderRadius: 12, overflow: "hidden",
                    boxShadow: "0 12px 30px rgba(0,0,0,0.10)", border: `1px solid ${C.line}` }}>
                    {DIVISIONS.map((d) => (
                      <button key={d.id} onClick={() => { setDivId(d.id); setDivOpen(false); setEditing(null); }}
                        className="ccs-tap flex items-center justify-between w-full"
                        style={{ padding: "11px 14px", border: "none", cursor: "pointer", textAlign: "left",
                          background: "transparent", color: d.id === divId ? C.accent : C.ink,
                          borderBottom: `1px solid ${C.lineSoft}` }}>
                        <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15 }}>{d.label}</span>
                        <span style={{ fontSize: 12, color: C.inkFaint }}>{d.teams.length}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* tabs */}
            <div style={{ display: "flex", gap: 20, marginTop: (tab === "table" || tab === "fixtures") ? 18 : 4,
              borderBottom: `1px solid ${C.line}` }}>
              {[["home", "Home"], ["fixtures", "Fixtures"], ["table", "Table"], ["club", "Teams"], ["profile", "Player"]].map(([k, lbl]) => (
                <button key={k} onClick={() => setTab(k)} className="ccs-tap"
                  style={{ background: "none", border: "none", cursor: "pointer", padding: "0 0 10px",
                    fontFamily: F.body, fontWeight: 600, fontSize: 14, letterSpacing: 0.2,
                    color: tab === k ? C.ink : C.inkFaint,
                    borderBottom: `2px solid ${tab === k ? C.ink : "transparent"}`, marginBottom: -1 }}>
                  {lbl}
                </button>
              ))}
            </div>

            {(tab === "table" || tab === "fixtures") && (
              <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 12, letterSpacing: 0.2 }}>
                Spring 2026&nbsp; · &nbsp;Matchweek {state.currentRound} of {state.totalRounds}&nbsp; · &nbsp;
                {state.playedCount} played&nbsp; · &nbsp;{state.goals} goals
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              {tab === "home" && (myTeam
                ? <HomeView myTeam={myTeam} fixturesByDiv={fixturesByDiv} rsvp={rsvp} setRsvp={setRsvp}
                    onOpen={setSelMatch} goTo={setTab} openProfile={() => setTab("profile")}
                    goRef={() => setRole("ref")} goalsStore={goalsStore} goAdmin={() => setRole("admin")} goAssoc={() => setRole("assoc")}
                    openTeam={() => setTab("club")} teamChat={teamChat} myTeams={myTeams} switchTeam={switchTeam} extraPlayers={extraPlayers} following={following} onOpenTeam={setSelTeam} />
                : <FindClubHome fixturesByDiv={fixturesByDiv} onOpenTeam={setSelTeam} onOpenClub={setSelClub} following={following} onOrganize={() => setRole("assoc")} onRef={() => setRole("ref")} onProfile={() => setTab("profile")} freeAgent={freeAgent} setFreeAgent={setFreeAgent} leagueManagers={leagueManagers} claims={claims} submitClaim={submitClaim} withdrawClaim={withdrawClaim} />)}
              {tab === "table" && (
                <TableView standings={standings} myTeam={myTeam} setMyTeam={setMyTeam} following={following} toggleFollow={toggleFollow}
                  fixtures={fixtures} playoffCut={playoffCut} champions={div.champions} onOpenTeam={openTeamProfile} />
              )}
              {tab === "fixtures" && (
                <FixturesView rounds={rounds} myTeam={myTeam} currentRound={state.currentRound}
                  editing={editing} setEditing={setEditing} saveScore={saveScore} onOpen={setSelMatch} onOpenTeam={openTeamProfile} />
              )}
              {tab === "who" && (myTeam
                ? <WhoView myTeam={myTeam} fixturesByDiv={fixturesByDiv}
                    rsvp={rsvp} setRsvp={setRsvp} invited={invited} setInvited={setInvited} onOpen={setSelMatch}
                    teamRoles={teamRoles} teamChat={teamChat} extraPlayers={extraPlayers} />
                : <FindClubHome fixturesByDiv={fixturesByDiv} onOpenTeam={setSelTeam} onOpenClub={setSelClub} following={following} onOrganize={() => setRole("assoc")} onRef={() => setRole("ref")} onProfile={() => setTab("profile")} freeAgent={freeAgent} setFreeAgent={setFreeAgent} leagueManagers={leagueManagers} claims={claims} submitClaim={submitClaim} withdrawClaim={withdrawClaim} />)}
              {tab === "club" && (
                <ClubsList fixturesByDiv={fixturesByDiv} onOpenTeam={openTeamProfile} clubOwners={clubOwners} />
              )}
              {tab === "profile" && (
                <ProfileView myTeam={myTeam} myTeams={myTeams} onOpenTeam={openTeamProfile} onFindClub={() => { setShowProfile(false); setTab("home"); }}
                  fixturesByDiv={fixturesByDiv} goalsStore={goalsStore}
                  cardsByMatch={cards} profile={profile} setProfile={setProfile} freeAgent={freeAgent} setFreeAgent={setFreeAgent} onRoles={() => setShowRoles(true)}
                  onBack={null} onOpen={setSelMatch} />
              )}
            </div>

            {(tab !== "club" && tab !== "profile") && <p style={{ color: C.inkFaint, fontSize: 12, marginTop: 26, lineHeight: 1.6 }}>
              {tab === "home"
                ? "Your club at a glance — tap any section to open it. Prototype — data resets on reload."
                : tab === "who"
                ? "Tap any teammate to set their status (No reply → In → Maybe → Out). Prototype — resets on reload."
                : "Tap a match to open the report. Tap any score or kickoff time to enter a result — the table recomputes instantly."}
            </p>}
          </>
        )}
      </div>
    </div>
  );
}

/* ============================ TABLE ============================ */
function TableView({ standings, myTeam, setMyTeam, fixtures, playoffCut, champions, following = [], toggleFollow, onOpenTeam }) {
  const num = { fontVariantNumeric: "tabular-nums", fontWeight: 500 };
  const th = { fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", color: C.inkFaint,
    fontWeight: 600, padding: "0 0 12px", textAlign: "center" };
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="w-full" style={{ borderCollapse: "collapse", minWidth: 330 }}>
        <thead>
          <tr>
            <th style={{ ...th, width: 22, textAlign: "left" }}>#</th>
            <th style={{ ...th, textAlign: "left", paddingLeft: 8 }}>Club</th>
            <th style={th}>P</th>
            <th className="hidden sm:table-cell" style={th}>W</th>
            <th className="hidden sm:table-cell" style={th}>D</th>
            <th className="hidden sm:table-cell" style={th}>L</th>
            <th className="hidden md:table-cell" style={th}>GF</th>
            <th className="hidden md:table-cell" style={th}>GA</th>
            <th style={th}>GD</th>
            <th style={{ ...th, color: C.ink }}>Pts</th>
            <th className="hidden sm:table-cell" style={{ ...th, textAlign: "right" }}>Form</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((r, i) => {
            const mine = r.team === myTeam;
            const fav = following.includes(r.team);
            const cut = r.pos === playoffCut;
            return (
              <tr key={r.team} className="ccs-row ccs-up"
                style={{ animationDelay: `${i * 30}ms`, borderTop: `1px solid ${C.lineSoft}`,
                  borderBottom: cut ? `1px solid ${C.cut}` : "none" }}>
                <td style={{ padding: "13px 0", ...num, fontWeight: 600,
                  color: r.pos <= playoffCut ? C.ink : C.inkFaint, textAlign: "left", position: "relative" }}>
                  {mine && <span style={{ position: "absolute", left: -22, top: "50%",
                    transform: "translateY(-50%)", width: 3, height: 18, background: C.accent, borderRadius: 2 }} />}
                  {r.pos}
                </td>
                <td style={{ padding: "13px 8px" }}>
                  <span className="flex items-center gap-2">
                    <button onClick={() => toggleFollow && toggleFollow(r.team)} className="ccs-tap"
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", flexShrink: 0 }} aria-label="Follow">
                      <Star size={12} fill={fav ? C.accent : "none"} color={fav ? C.accent : C.inkFaint}
                        style={{ opacity: fav ? 1 : 0.45 }} />
                    </button>
                    <button onClick={() => onOpenTeam && onOpenTeam(r.team)} className="ccs-tap"
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left", minWidth: 0 }}>
                      <span style={{ fontFamily: F.display, fontWeight: mine ? 700 : 500, fontSize: 15,
                        color: mine ? C.accent : C.ink, whiteSpace: "nowrap", borderBottom: `1px solid ${C.line}` }}>{r.team}</span>
                    </button>
                  </span>
                </td>
                <td style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.P}</td>
                <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.ink }}>{r.W}</td>
                <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.D}</td>
                <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.inkFaint }}>{r.L}</td>
                <td className="hidden md:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.GF}</td>
                <td className="hidden md:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.GA}</td>
                <td style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.GD > 0 ? `+${r.GD}` : r.GD}</td>
                <td style={{ textAlign: "center", fontFamily: F.display, fontWeight: 800, fontSize: 16,
                  color: C.ink, fontVariantNumeric: "tabular-nums" }}>{r.Pts}</td>
                <td className="hidden sm:table-cell">
                  <div className="flex" style={{ gap: 3, justifyContent: "flex-end" }}>
                    {teamForm(r.team, fixtures).map((f, j) => <FormPill key={j} r={f} />)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 14, letterSpacing: 0.3 }}>
        Top {playoffCut} advance to the playoffs{champions ? ` · reigning champions: ${champions}` : ""}
      </div>
    </div>
  );
}

/* ============================ FIXTURES ============================ */
function FixturesView({ rounds, myTeam, currentRound, editing, setEditing, saveScore, onOpen, onOpenTeam }) {
  return (
    <div className="flex" style={{ flexDirection: "column", gap: 26 }}>
      {rounds.map((rd, ri) => {
        const isCurrent = rd.round === currentRound;
        return (
          <div key={rd.round} className="ccs-up" style={{ animationDelay: `${ri * 36}ms` }}>
            <div className="flex items-baseline gap-2" style={{ marginBottom: 4, paddingBottom: 10,
              borderBottom: `1px solid ${C.line}` }}>
              <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14, color: C.ink }}>
                Matchweek {rd.round}</span>
              <span style={{ fontSize: 12, color: C.inkFaint }}>{fmtDate(rd.date)}</span>
              {isCurrent && <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 1,
                textTransform: "uppercase", color: C.accent, marginLeft: "auto" }}>This week</span>}
            </div>
            {rd.fx.map((f) => (
              <FixtureRow key={f.id} f={f} myTeam={myTeam}
                editing={editing} setEditing={setEditing} saveScore={saveScore} onOpen={onOpen} onOpenTeam={onOpenTeam} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
function FixtureRow({ f, myTeam, editing, setEditing, saveScore, onOpen, onOpenTeam }) {
  const isEditing = editing && editing.id === f.id;
  const nameStyle = (team) => ({
    fontFamily: F.display, fontSize: 15, fontWeight: team === myTeam ? 700 : 500,
    color: team === myTeam ? C.accent : C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  });
  const bigNum = { fontFamily: F.display, fontWeight: 800, fontSize: 19, color: C.ink, fontVariantNumeric: "tabular-nums" };
  const stop = (e, fn) => { e.stopPropagation(); fn(); };
  return (
    <div className="ccs-row" onClick={() => onOpen(f.id)}
      style={{ padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}`, cursor: "pointer" }}>
      <div className="flex items-center" style={{ gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}><button onClick={(e) => stop(e, () => onOpenTeam && onOpenTeam(f.home))} className="ccs-tap" style={{ ...nameStyle(f.home), background: "none", border: "none", padding: 0, cursor: "pointer", display: "block", width: "100%", textAlign: "right" }}>{f.home}</button></div>
        <div style={{ minWidth: 64, display: "flex", justifyContent: "center" }}>
          {isEditing ? (
            <div className="flex items-center" style={{ gap: 7 }} onClick={(e) => e.stopPropagation()}>
              <ScoreInput value={editing.h} onChange={(v) => setEditing({ ...editing, h: v })} />
              <span style={{ color: C.inkFaint }}>–</span>
              <ScoreInput value={editing.a} onChange={(v) => setEditing({ ...editing, a: v })} />
              <button onClick={saveScore} className="ccs-tap" style={{ marginLeft: 4, background: "none",
                border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>Save</button>
            </div>
          ) : f.played ? (
            <button onClick={(e) => stop(e, () => setEditing({ id: f.id, h: String(f.homeScore), a: String(f.awayScore) }))}
              className="ccs-tap ccs-score flex items-center" style={{ background: "none", border: "none",
                cursor: "pointer", padding: 0, gap: 7, color: C.ink }}>
              <span style={bigNum}>{f.homeScore}</span>
              <span style={{ color: C.inkFaint, fontSize: 12 }}>–</span>
              <span style={bigNum}>{f.awayScore}</span>
            </button>
          ) : (
            <button onClick={(e) => stop(e, () => setEditing({ id: f.id, h: "", a: "" }))} className="ccs-tap ccs-time"
              style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: F.body,
                fontWeight: 600, fontSize: 13, color: C.inkSoft, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {f.time}
            </button>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}><button onClick={(e) => stop(e, () => onOpenTeam && onOpenTeam(f.away))} className="ccs-tap" style={{ ...nameStyle(f.away), background: "none", border: "none", padding: 0, cursor: "pointer", display: "block", width: "100%", textAlign: "left" }}>{f.away}</button></div>
      </div>
      <div style={{ textAlign: "center", marginTop: 4 }}>
        <span style={{ fontSize: 11, color: C.inkFaint }}>{f.field}</span>
      </div>
    </div>
  );
}
function ScoreInput({ value, onChange }) {
  return (
    <input className="ccs-num" type="number" inputMode="numeric" min={0} max={30} value={value}
      onChange={(e) => onChange(e.target.value)} autoFocus={value === ""}
      style={{ width: 30, textAlign: "center", border: "none", borderBottom: `1.5px solid ${C.ink}`,
        background: "transparent", color: C.ink, fontFamily: F.display, fontWeight: 800, fontSize: 18,
        outline: "none", fontVariantNumeric: "tabular-nums", padding: "0 0 2px" }} />
  );
}

/* ============================ WHO'S IN ============================ */
function WhoEmpty() {
  return (
    <div style={{ textAlign: "center", padding: "48px 0", color: C.inkFaint }}>
      <Star size={20} color={C.inkFaint} style={{ opacity: 0.5 }} />
      <p style={{ marginTop: 12, fontSize: 14 }}>
        Pin your team on the <b style={{ color: C.ink }}>Table</b> tab to track who’s in.
      </p>
    </div>
  );
}
function WhoView({ myTeam, fixturesByDiv, rsvp, setRsvp, invited, setInvited, onOpen, teamRoles, teamChat, extraPlayers = {} }) {
  const myDiv = DIVISIONS.find((d) => d.teams.includes(myTeam)) || DIVISIONS[0];
  const fixtures = fixturesByDiv[myDiv.id];

  const nextMatch = useMemo(() => {
    const mine = fixtures.filter((f) => f.home === myTeam || f.away === myTeam);
    const upcoming = mine.filter((f) => !f.played).sort((a, b) => a.round - b.round);
    return upcoming[0] || mine.sort((a, b) => b.round - a.round)[0];
  }, [fixtures, myTeam]);

  const { roster, statusOf, counts } = squadCounts(myTeam, myDiv, rsvp, extraPlayers[myTeam] || []);
  const roles = teamRoles[myTeam] || { managers: [], captains: [] };
  const canManage = [...(roles.managers || []), ...(roles.captains || [])].includes("You");
  const isManager = (roles.managers || []).includes("You");
  const chat = (teamChat && teamChat[myTeam]) || "";
  const meta = chatMeta(chat) || { app: "Group chat" };
  const NEXT = { none: "in", in: "maybe", maybe: "out", out: "none" };
  const cycle = (pid) => setRsvp((p) => ({ ...p, [`${myTeam}:${pid}`]: NEXT[statusOf(pid)] }));
  const setMine = (s) => setRsvp((p) => ({ ...p, [`${myTeam}:you`]: s }));
  const mine = statusOf("you");

  const sorted = [...roster].sort((a, b) =>
    (a.you ? -1 : b.you ? 1 : 0) || STATUS_RANK[statusOf(a.id)] - STATUS_RANK[statusOf(b.id)] ||
    a.name.localeCompare(b.name));

  const short = myDiv.min - counts.in;
  const enough = short <= 0;
  const fmt = myDiv.label.match(/\d+v\d+/)?.[0] || "this format";

  const faList = useMemo(() => {
    const start = hashStr(myTeam + "fa") % FREE_AGENTS.length;
    return [0, 1, 2].map((i) => FREE_AGENTS[(start + i) % FREE_AGENTS.length]);
  }, [myTeam]);
  const isInvited = (n) => invited[`${myTeam}:${n}`];
  const toggleInvite = (n) => setInvited((p) => ({ ...p, [`${myTeam}:${n}`]: !p[`${myTeam}:${n}`] }));

  const opp = nextMatch.home === myTeam ? nextMatch.away : nextMatch.home;
  const homeAway = nextMatch.home === myTeam ? "Home" : "Away";

  return (
    <div className="ccs-up">
      {/* next match (tap to open report) */}
      <div className="ccs-tap" onClick={() => onOpen(nextMatch.id)}
        style={{ paddingBottom: 18, borderBottom: `1px solid ${C.line}`, cursor: "pointer" }}>
        <div className="flex items-baseline" style={{ gap: 8 }}>
          <span style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
            color: C.inkFaint, fontWeight: 600 }}>Next match</span>
          {!nextMatch.played && <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 1,
            textTransform: "uppercase", color: C.accent, marginLeft: "auto" }}>This week</span>}
        </div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, marginTop: 8, lineHeight: 1.15 }}>
          {myTeam} <span style={{ color: C.inkFaint, fontWeight: 500 }}>v</span> {opp}
        </div>
        <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 6 }}>
          {fmtDate(nextMatch.date)} · {nextMatch.time} · {nextMatch.field}
          <span style={{ color: C.inkFaint }}> · {homeAway}</span>
        </div>
      </div>

      {/* availability hero */}
      <div style={{ padding: "22px 0 20px", borderBottom: `1px solid ${C.line}` }}>
        <div className="flex items-end" style={{ gap: 10 }}>
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 52, lineHeight: 0.9,
            color: C.ink, fontVariantNumeric: "tabular-nums" }}>{counts.in}</span>
          <span style={{ fontSize: 15, color: C.inkSoft, paddingBottom: 6 }}>
            in{counts.maybe > 0 ? ` · ${counts.maybe} maybe` : ""}
          </span>
        </div>
        <div style={{ marginTop: 12, fontSize: 14, fontWeight: 600, color: enough ? C.ink : C.accent }}>
          {enough ? "Good to go" : `Short ${short} to field a side`}
          <span style={{ color: C.inkFaint, fontWeight: 400 }}>
            {enough
              ? counts.in >= myDiv.ideal ? " · full squad" : ` · ${myDiv.min} needed, room for ${myDiv.ideal - counts.in} sub${myDiv.ideal - counts.in === 1 ? "" : "s"}`
              : ` · ${myDiv.min} needed for ${fmt}`}
          </span>
        </div>
        <div className="flex" style={{ gap: 4, marginTop: 14, flexWrap: "wrap" }}>
          {Array.from({ length: myDiv.ideal }).map((_, i) => {
            const filledIn = i < counts.in;
            const filledMaybe = !filledIn && i < counts.in + counts.maybe;
            const atMin = i === myDiv.min - 1;
            return (
              <span key={i} style={{ width: 14, height: 14, borderRadius: 3,
                background: filledIn ? C.ink : filledMaybe ? C.gray : "transparent",
                border: filledIn || filledMaybe ? "none" : `1px solid ${C.line}`,
                boxShadow: atMin ? `inset 0 -3px 0 ${C.accent}` : "none" }} />
            );
          })}
        </div>
        <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 7, letterSpacing: 0.3 }}>
          <span style={{ color: C.accent }}>▎</span> minimum to play
        </div>
      </div>

      {/* your status */}
      <div style={{ padding: "20px 0", borderBottom: `1px solid ${C.line}` }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
          color: C.inkFaint, fontWeight: 600, marginBottom: 10 }}>Your status</div>
        <div className="flex" style={{ gap: 8 }}>
          {["in", "maybe", "out"].map((s) => {
            const on = mine === s;
            return (
              <button key={s} onClick={() => setMine(s)} className="ccs-tap"
                style={{ flex: 1, padding: "11px 0", borderRadius: 10, cursor: "pointer",
                  fontFamily: F.body, fontWeight: 600, fontSize: 14,
                  border: `1px solid ${on ? C.ink : C.line}`,
                  background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>
                {STATUS_LABEL[s]}
              </button>
            );
          })}
        </div>
      </div>

      {chat && (
        <a href={chat} target="_blank" rel="noopener noreferrer"
          className="ccs-tap flex items-center justify-center"
          style={{ marginTop: 14, padding: "12px 0", borderRadius: 10, gap: 8, textDecoration: "none",
            border: `1px solid ${enough ? C.line : C.ink}`, background: enough ? "transparent" : C.ink,
            color: enough ? C.inkSoft : "#fff", fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
          <MessageCircle size={15} />
          {enough ? `Message the squad on ${meta.app}` : `Short ${short} — nudge the squad on ${meta.app}`}
        </a>
      )}

      {/* roster */}
      <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 16 }}>
        {canManage
          ? "You manage this squad — tap anyone to set their availability."
          : "You can set your own status above; only the captain or manager can set others'."}
      </div>
      <div style={{ paddingTop: 6 }}>
        {sorted.map((p) => {
          const st = statusOf(p.id);
          const isCap = (roles.captains || []).includes(p.name);
          const isMgr = (roles.managers || []).includes(p.name);
          const editable = p.you || canManage;
          return (
            <button key={p.id} onClick={editable ? () => cycle(p.id) : undefined}
              className="ccs-row flex items-center justify-between w-full"
              style={{ background: "none", border: "none", cursor: editable ? "pointer" : "default",
                textAlign: "left", padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <span className="flex items-center" style={{ gap: 8, minWidth: 0 }}>
                {p.you && <span style={{ width: 3, height: 16, background: C.accent, borderRadius: 2, flexShrink: 0 }} />}
                <span style={{ fontFamily: F.display, fontWeight: p.you ? 700 : 500, fontSize: 15,
                  color: p.you ? C.accent : C.ink, whiteSpace: "nowrap" }}>{p.name}</span>
                {isCap && <RoleBadge kind="C" />}
                {isMgr && <RoleBadge kind="M" />}
                <span style={{ fontSize: 11, color: C.inkFaint, letterSpacing: 0.5 }}>{p.pos}</span>
              </span>
              <span className="flex items-center" style={{ gap: 7 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: STATUS_COLOR[st] }}>{STATUS_LABEL[st]}</span>
                <StatusDot status={st} />
              </span>
            </button>
          );
        })}
      </div>

      {/* free agents */}
      {counts.in < myDiv.ideal && (
        <div style={{ marginTop: 22, paddingTop: 18, borderTop: `1px solid ${C.line}` }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
            color: C.inkFaint, fontWeight: 600 }}>
            {enough ? "Free agents available" : "Need a sub? Free agents available"}
          </div>
          <div style={{ marginTop: 6 }}>
            {faList.map((n, i) => {
              const inv = isInvited(n);
              return (
                <div key={n} className="flex items-center justify-between"
                  style={{ padding: "11px 4px", borderBottom: i < faList.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
                  <span style={{ fontFamily: F.display, fontWeight: 500, fontSize: 15, color: C.ink }}>
                    {n} <span style={{ fontSize: 11, color: C.inkFaint, fontFamily: F.body }}>free agent</span>
                  </span>
                  <button onClick={() => toggleInvite(n)} className="ccs-tap flex items-center"
                    style={{ background: "none", border: "none", cursor: "pointer", gap: 5,
                      color: inv ? C.inkFaint : C.accent, fontWeight: 600, fontSize: 13, fontFamily: F.body }}>
                    {inv && <Check size={13} color={C.inkFaint} />}
                    {inv ? "Invited" : "Invite"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ HOME ============================ */
function ordinal(n) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function FollowedTeams({ following = [], fixturesByDiv, onOpenTeam }) {
  if (!following.length) return null;
  const rows = following.map((team) => {
    const div = divOfTeam(team);
    const standings = standingsFor(div, fixturesByDiv[div.id]);
    const r = standings.find((x) => x.team === team) || { pos: 0 };
    const played = (fixturesByDiv[div.id] || []).filter((f) => (f.home === team || f.away === team) && f.played).sort((a, b) => b.round - a.round);
    const last = played[0];
    let res = null, opp = null, score = null;
    if (last) {
      const gf = last.home === team ? last.homeScore : last.awayScore;
      const ga = last.home === team ? last.awayScore : last.homeScore;
      res = gf > ga ? "W" : gf < ga ? "L" : "D";
      opp = last.home === team ? last.away : last.home;
      score = gf + "–" + ga;
    }
    return { team, pos: r.pos, total: div.teams.length, res, opp, score };
  });
  return (
    <div style={{ marginTop: 22 }}>
      <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 10 }}>Teams you follow</div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
        {rows.map((row, i) => (
          <button key={row.team} onClick={() => onOpenTeam && onOpenTeam(row.team)} className="ccs-tap w-full"
            style={{ background: "none", border: "none", borderTop: i ? `1px solid ${C.lineSoft}` : "none", cursor: "pointer", textAlign: "left", display: "block", padding: "13px 15px" }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15.5, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.team}</span>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 12.5, color: C.inkFaint, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                {row.pos > 0 ? ordinal(row.pos) : "—"}{row.pos > 0 ? <span style={{ color: C.cut, fontWeight: 600 }}>{` of ${row.total}`}</span> : null}
              </span>
            </div>
            <div className="flex items-center" style={{ gap: 8, marginTop: 7 }}>
              {row.res ? (
                <>
                  <FormPill r={row.res} />
                  <span style={{ fontSize: 12.5, color: C.inkSoft, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{row.score}</span>
                  <span style={{ fontSize: 12, color: C.inkFaint, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>vs {row.opp}</span>
                </>
              ) : (
                <span style={{ fontSize: 12, color: C.inkFaint }}>No games played yet</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
function ClubsList({ fixturesByDiv, onOpenTeam, clubOwners = {} }) {
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const palette = [C.win, C.info, C.accent, C.draw, C.ink2];
  const total = DIVISIONS.reduce((n, dv) => n + dv.teams.length, 0);
  const RowCrest = ({ team }) => {
    const club = CLUBS[clubIdOf(team)];
    if (club && club.crest) return <img src={club.crest} alt="" style={{ width: 36, height: 36, borderRadius: 9, objectFit: "cover", flexShrink: 0, border: `1px solid ${C.line}` }} />;
    const initials = (team.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
    return (
      <span style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0, background: palette[hashStr(team) % palette.length], display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 13, color: "#fff" }}>{initials}</span>
      </span>
    );
  };
  return (
    <div className="ccs-up">
      <div className="flex items-center justify-between" style={{ marginBottom: 2 }}>
        <div style={eyebrow}>All teams</div>
        <div style={{ fontSize: 11.5, color: C.inkFaint, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{total}</div>
      </div>
      {DIVISIONS.map((dv) => {
        const standings = standingsFor(dv, fixturesByDiv[dv.id]);
        const teams = [...dv.teams].sort((a, b) => ((standings.find((r) => r.team === a) || { pos: 99 }).pos) - ((standings.find((r) => r.team === b) || { pos: 99 }).pos));
        return (
          <div key={dv.id} style={{ marginTop: 18 }}>
            <div style={{ ...eyebrow, color: C.inkSoft, marginBottom: 8 }}>{dv.label}</div>
            <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
              {teams.map((team, i) => {
                const reg = !!CLUBS[clubIdOf(team)];
                const owner = (clubOwners[clubIdOf(team)] || [])[0] || (reg && CLUBS[clubIdOf(team)].owner) || null;
                const r = standings.find((x) => x.team === team) || { pos: 0, W: 0, D: 0, L: 0 };
                return (
                  <button key={team} onClick={() => onOpenTeam(team)} className="ccs-tap w-full"
                    style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", borderTop: i ? `1px solid ${C.lineSoft}` : "none", cursor: "pointer", padding: "12px 14px" }}>
                    <div className="flex items-center" style={{ gap: 12 }}>
                      <RowCrest team={team} />
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span className="flex items-center" style={{ gap: 7 }}>
                          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15.5, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{team}</span>
                          {reg && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: C.accent, border: `1px solid ${C.accent}`, borderRadius: 6, padding: "1px 5px", flexShrink: 0 }}>Club</span>}
                        </span>
                        <span style={{ display: "block", fontSize: 11.5, color: C.inkFaint, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {owner ? `Owner \u00b7 ${owner}` : (r.pos > 0 ? `${ordinal(r.pos)} of ${dv.teams.length} \u00b7 ${r.W}W ${r.D}D ${r.L}L` : "\u2014")}
                        </span>
                      </span>
                      <ChevronRight size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function FindClubHome({ fixturesByDiv, onOpenTeam, onOpenClub, following = [], onOrganize, onRef, onProfile, freeAgent, setFreeAgent }) {
  const [view, setView] = useState("home");
  const [league, setLeague] = useState(DIVISIONS[0].id);
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const chip = { fontFamily: F.body, fontWeight: 600, fontSize: 11.5, color: C.inkSoft, padding: "5px 9px", borderRadius: 8, background: C.lineSoft, border: `1px solid ${C.line}` };
  const d = DIVISIONS.find((x) => x.id === league) || DIVISIONS[0];
  const open = (team) => { const cid = clubIdOf(team); if (CLUBS[cid]) onOpenClub(cid); else onOpenTeam(team); };
  const fa = freeAgent || { active: false, leagues: [], note: "" };
  const faLeagues = fa.leagues || [];
  const faHere = faLeagues.includes(d.id);
  const toggleFA = () => setFreeAgent && setFreeAgent((p) => {
    const ls = p.leagues || [];
    if (ls.includes(d.id)) { const next = ls.filter((x) => x !== d.id); return { ...p, leagues: next, active: next.length > 0 }; }
    return { ...p, leagues: [...ls, d.id], active: true };
  });
  const standings = standingsFor(d, fixturesByDiv[d.id]);
  const teams = [...d.teams].sort((a, b) => {
    const pa = (standings.find((r) => r.team === a) || { pos: 99 }).pos;
    const pb = (standings.find((r) => r.team === b) || { pos: 99 }).pos;
    return pa - pb;
  });
  const usedVenues = VENUES;
  const openFind = (id) => { if (id) setLeague(id); setView("find"); };

  // ===== FIND A TEAM menu =====
  if (view === "find") {
    return (
      <div className="ccs-up">
        <button onClick={() => setView("home")} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 12 }}>
          <ArrowLeft size={16} /> Home
        </button>
        <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#71717A", fontWeight: 700 }}>Join a squad</div>
          <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "8px 0 0", lineHeight: 1.08, color: "#fff" }}>Find a team</h2>
          <div style={{ fontSize: 13, color: "#A1A1AA", marginTop: 8, lineHeight: 1.5 }}>
            Pick a league, open a team and apply &mdash; or list yourself as a free agent so managers come to you.
          </div>
        </div>

        <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>Leagues</div>
        <div style={{ border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", background: "#fff" }}>
          {DIVISIONS.map((dv, i) => {
            const on = league === dv.id;
            return (
              <button key={dv.id} onClick={() => setLeague(dv.id)} className="ccs-tap"
                style={{ position: "relative", display: "block", width: "100%", textAlign: "left", cursor: "pointer", border: "none",
                  background: on ? C.ink : "transparent", color: on ? "#fff" : C.ink,
                  borderTop: i ? `1px solid ${C.lineSoft}` : "none", padding: "15px 16px 15px 18px" }}>
                {on && <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: C.accent }} />}
                <div className="flex items-center justify-between" style={{ gap: 12 }}>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontFamily: F.display, fontWeight: 700, fontSize: 17, lineHeight: 1.15, color: on ? "#fff" : C.ink }}>{dv.label}</span>
                    <span style={{ display: "block", fontSize: 11.5, marginTop: 4, color: on ? "#A1A1AA" : C.inkFaint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {dv.example ? "Example league" : dv.champions ? <><span style={{ color: C.accent }}>&#9884;</span> Champions &middot; {dv.champions}</> : "Current season"}
                    </span>
                  </span>
                  <span className="flex items-center" style={{ gap: 9, flexShrink: 0 }}>
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 12, color: on ? "#fff" : C.inkSoft, padding: "4px 9px", borderRadius: 999, border: `1px solid ${on ? "rgba(255,255,255,0.28)" : C.line}` }}>
                      {dv.teams.length} teams
                    </span>
                    {on ? <Check size={18} color="#fff" /> : <ChevronRight size={16} color={C.inkFaint} />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 16, borderRadius: 14, padding: "14px 16px", border: `1px solid ${faHere ? C.win : C.line}`, background: faHere ? "#F1FAF3" : "#FAFAF7" }}>
          <div className="flex items-center justify-between" style={{ gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15.5, color: C.ink }}>Be a free agent</div>
              <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 3, lineHeight: 1.45 }}>
                {faHere ? `You're listed in ${d.label}. Managers can invite you to their squad.` : `List yourself in ${d.label} and let managers recruit you.`}
              </div>
            </div>
            <button onClick={toggleFA} className="ccs-tap" aria-label="Free agent"
              style={{ width: 46, height: 28, borderRadius: 28, border: "none", cursor: "pointer", background: faHere ? C.win : C.cut, position: "relative", flexShrink: 0, transition: "background .2s" }}>
              <span style={{ position: "absolute", top: 3, left: faHere ? 21 : 3, width: 22, height: 22, borderRadius: 22, background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.3)" }} />
            </button>
          </div>
          {fa.active && faLeagues.length > 0 && (
            <div style={{ fontSize: 11.5, color: C.win, fontWeight: 600, marginTop: 10 }}>
              Listed in {faLeagues.length} league{faLeagues.length === 1 ? "" : "s"} &middot; edit anytime in your profile.
            </div>
          )}
        </div>

        <div style={{ ...eyebrow, marginTop: 22, marginBottom: 2 }}>{d.label} &middot; Teams</div>
        {teams.map((team) => {
          const r = standings.find((x) => x.team === team) || { pos: 0, W: 0, D: 0, L: 0 };
          const cid = clubIdOf(team);
          const reg = !!CLUBS[cid];
          return (
            <button key={team} onClick={() => open(team)} className="ccs-row ccs-tap w-full"
              style={{ background: "none", border: "none", borderBottom: `1px solid ${C.lineSoft}`, cursor: "pointer", textAlign: "left", display: "block", padding: "14px 4px" }}>
              <div className="flex items-center justify-between" style={{ gap: 10 }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink }}>{team}</span>
                  <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>
                    {r.pos > 0 ? `${ordinal(r.pos)} of ${d.teams.length}` : "\u2014"} &middot; {r.W}W {r.D}D {r.L}L{reg ? " \u00b7 club" : ""}
                  </span>
                </span>
                <ChevronRight size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // ===== HOME dashboard (the teamless first screen) =====
  return (
    <div className="ccs-up">
      <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#71717A", fontWeight: 700 }}>Welcome</div>
        <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 24, margin: "8px 0 0", lineHeight: 1.1, color: "#fff" }}>Crescent City Soccer</h2>
        <div style={{ fontSize: 13, color: "#A1A1AA", marginTop: 8, lineHeight: 1.5 }}>
          New Orleans&rsquo; weekly leagues. Find a team to join, follow the clubs you like, and see where the games are played.
        </div>
      </div>

      <div className="flex" style={{ gap: 10, marginTop: 14 }}>
        <button onClick={() => openFind()} className="ccs-tap" style={{ flex: 1, padding: "15px 12px", borderRadius: 14, border: "none", cursor: "pointer", background: C.accent, color: "#fff", fontFamily: F.display, fontWeight: 800, fontSize: 15 }}>
          Find a team
        </button>
        <button onClick={onProfile} className="ccs-tap" style={{ flex: 1, padding: "15px 12px", borderRadius: 14, cursor: "pointer", background: "#fff", color: C.ink, border: `1px solid ${C.ink}`, fontFamily: F.display, fontWeight: 800, fontSize: 15 }}>
          Create profile
        </button>
      </div>

      <FollowedTeams following={following} fixturesByDiv={fixturesByDiv} onOpenTeam={onOpenTeam} />

      <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>The leagues</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DIVISIONS.map((dv) => {
          const upcoming = (fixturesByDiv[dv.id] || []).filter((f) => !f.played).length;
          return (
            <button key={dv.id} onClick={() => openFind(dv.id)} className="ccs-clubcard ccs-tap" style={{ textAlign: "left", width: "100%", border: `1px solid ${C.line}`, borderRadius: 16, padding: "15px 16px", background: "#fff", cursor: "pointer" }}>
              <div className="flex items-center justify-between" style={{ gap: 12 }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontFamily: F.display, fontWeight: 800, fontSize: 17, color: C.ink }}>{dv.label}</span>
                  <span style={{ display: "block", fontSize: 12, color: C.inkSoft, marginTop: 4 }}>
                    {dv.champions ? <><span style={{ color: C.accent }}>&#9884;</span> Champions &middot; {dv.champions}</> : "New season"}
                  </span>
                </span>
                <ChevronRight size={17} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </div>
              <div className="flex" style={{ gap: 7, marginTop: 12, flexWrap: "wrap" }}>
                <span style={chip}>{dv.teams.length} teams</span>
                {dv.season && <span style={chip}>{dv.season}</span>}
                <span style={chip}>{upcoming} upcoming</span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>Where it&rsquo;s played</div>
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 4, WebkitOverflowScrolling: "touch" }}>
        {usedVenues.map((v) => (
          <div key={v.id} style={{ width: 230, height: 272, flexShrink: 0, display: "flex" }}>
            <VenueCard venue={v} label="Field" />
          </div>
        ))}
      </div>

      <div style={{ marginTop: 26, paddingTop: 16, borderTop: `1px solid ${C.lineSoft}`, display: "flex", flexDirection: "column", gap: 12 }}>
        <button onClick={onRef} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: 12.5, color: C.inkSoft, fontFamily: F.body, fontWeight: 500, textAlign: "left" }}>
          Referee in this league? Open your whistle &rarr;
        </button>
        <button onClick={onOrganize} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: 12.5, color: C.inkSoft, fontFamily: F.body, fontWeight: 500, textAlign: "left" }}>
          Run a league? Open the organizer console &rarr;
        </button>
      </div>
    </div>
  );
}
function HomeView({ myTeam, fixturesByDiv, rsvp, setRsvp, onOpen, goTo, openProfile, goRef, goalsStore, goAdmin, goAssoc, openTeam, teamChat, myTeams = [], switchTeam, extraPlayers = {}, following = [], onOpenTeam }) {
  const kbInset = useKeyboardInset();
  const myDiv = DIVISIONS.find((d) => d.teams.includes(myTeam)) || DIVISIONS[0];
  const fixtures = fixturesByDiv[myDiv.id];
  const standings = useMemo(() => standingsFor(myDiv, fixtures), [myDiv, fixtures]);
  const myRow = standings.find((r) => r.team === myTeam) || { pos: 0, Pts: 0 };

  const mine = useMemo(() => fixtures.filter((f) => f.home === myTeam || f.away === myTeam), [fixtures, myTeam]);
  const nextMatch = useMemo(() => mine.filter((f) => !f.played).sort((a, b) => a.round - b.round)[0] || null, [mine]);
  const lastMatch = useMemo(() => mine.filter((f) => f.played).sort((a, b) => b.round - a.round)[0] || null, [mine]);
  const personal = useMemo(() => {
    let goals = 0, games = 0;
    mine.filter((f) => f.played).forEach((f) => {
      games++;
      const g = matchGoals(f, myDiv, goalsStore);
      goals += (f.home === myTeam ? g.home : g.away).filter((x) => x.you).length;
    });
    return { goals, games };
  }, [mine, myDiv, myTeam, goalsStore]);

  const { counts, statusOf } = squadCounts(myTeam, myDiv, rsvp, extraPlayers[myTeam] || []);
  const myStatus = statusOf("you");
  const setMine = (s) => setRsvp((p) => ({ ...p, [`${myTeam}:you`]: s }));
  const short = myDiv.min - counts.in;
  const enough = short <= 0;
  const form = teamForm(myTeam, fixtures);
  const chat = (teamChat && teamChat[myTeam]) || "";
  const meta = chatMeta(chat) || { app: "Group chat" };
  const club = clubOf(myTeam);
  const [switchOpen, setSwitchOpen] = useState(false);
  const myByClub = useMemo(() => {
    const g = {};
    myTeams.forEach((t) => { const c = clubOf(t); (g[c.id] = g[c.id] || { club: c, teams: [] }).teams.push(t); });
    return Object.values(g);
  }, [myTeams]);

  const eyebrow = { fontSize: 10.5, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 600 };
  const rowBtn = { width: "100%", background: "none", border: "none", borderBottom: `1px solid ${C.line}`,
    cursor: "pointer", textAlign: "left", display: "block", padding: "15px 0" };
  const rowValue = { fontSize: 15, color: C.ink, fontWeight: 500, fontVariantNumeric: "tabular-nums" };
  const rowLabel = { fontSize: 11.5, color: C.inkFaint, fontWeight: 500 };
  const stop = (e) => e.stopPropagation();
  const opp = nextMatch && (nextMatch.home === myTeam ? nextMatch.away : nextMatch.home);

  return (
    <div className="ccs-up">
      {myTeams.length > 1 && (
        <button onClick={() => setSwitchOpen(true)} className="ccs-tap flex items-center justify-between"
          style={{ width: "100%", marginBottom: 14, padding: "9px 12px", borderRadius: 10, cursor: "pointer",
            background: "#FAFAF7", border: `1px solid ${C.line}` }}>
          <span className="flex items-center" style={{ gap: 8, minWidth: 0 }}>
            <ArrowLeftRight size={14} color={C.inkSoft} />
            <span style={{ fontSize: 12.5, color: C.inkSoft }}>Playing as</span>
            <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.ink, whiteSpace: "nowrap" }}>{myTeam}</span>
          </span>
          <span style={{ fontSize: 12, color: C.accent, fontWeight: 600, flexShrink: 0 }}>Switch</span>
        </button>
      )}

      {/* identity â name carries it; standing folded in & stated once */}
      <button onClick={openTeam} className="ccs-tap w-full" style={{ background: "none", border: "none",
        cursor: "pointer", textAlign: "left", padding: 0, display: "block" }}>
        {!club.solo && (
          <div style={{ fontSize: 12, color: C.inkFaint, fontWeight: 500, marginBottom: 3 }}>
            {club.name}{club.example ? " · example" : ""}
          </div>
        )}
        <div className="flex items-center justify-between" style={{ gap: 10 }}>
          <h2 style={{ fontFamily: F.display, fontWeight: 700, fontSize: 28, letterSpacing: 0,
            margin: 0, lineHeight: 1.04, minWidth: 0 }}>{myTeam}</h2>
          <ChevronRight size={18} color={C.inkFaint} style={{ flexShrink: 0 }} />
        </div>
        <div className="flex items-center justify-between" style={{ marginTop: 7, gap: 10 }}>
          <span style={{ fontSize: 13, color: C.inkSoft, minWidth: 0 }}>
            {myDiv.label}{myRow.pos > 0 ? ` · ${ordinal(myRow.pos)} of ${myDiv.teams.length}` : ""}
          </span>
          {form.length > 0 && (
            <div className="flex" style={{ gap: 3, flexShrink: 0 }}>{form.map((r, j) => <FormPill key={j} r={r} />)}</div>
          )}
        </div>
      </button>

      {/* the one hero: next match + RSVP — inverted for maximum contrast */}
      {nextMatch ? (
        <div className="ccs-tap" onClick={() => onOpen(nextMatch.id)}
          style={{ marginTop: 20, background: C.ink, borderRadius: 16, padding: 20, cursor: "pointer", color: "#fff" }}>
          <span style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, color: "#71717A" }}>Next match</span>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 23, marginTop: 9, lineHeight: 1.08, letterSpacing: 0, color: "#fff" }}>
            <span style={{ color: "#71717A", fontWeight: 500 }}>vs </span>{opp}
          </div>
          <div style={{ fontSize: 12, color: "#A1A1AA", marginTop: 8, letterSpacing: 0.2 }}>
            {(nextMatch.home === myTeam ? "HOME" : "AWAY")} · {fmtDate(nextMatch.date)} · {nextMatch.time} · {nextMatch.field}
          </div>

          <div onClick={stop} style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid #27272A` }}>
            <div className="flex items-center" style={{ gap: 7, marginBottom: 11 }}>
              {myStatus === "none" &&
                <span style={{ width: 7, height: 7, borderRadius: 9, background: C.accent, flexShrink: 0 }} />}
              <span style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
                {myStatus === "none" ? "You haven’t RSVP’d" : `You’re ${STATUS_LABEL[myStatus].toLowerCase()}`}
              </span>
            </div>
            <div className="flex" style={{ gap: 8 }}>
              {["in", "maybe", "out"].map((sv) => {
                const on = myStatus === sv;
                const fill = { in: C.win, maybe: C.draw, out: C.loss }[sv];
                return (
                  <button key={sv} onClick={() => setMine(sv)} className="ccs-tap"
                    style={{ flex: 1, padding: "11px 0", borderRadius: 9, cursor: "pointer",
                      fontFamily: F.body, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.3,
                      border: `1px solid ${on ? fill : "#3F3F46"}`,
                      background: on ? fill : "transparent", color: on ? "#fff" : "#D4D4D8" }}>
                    {STATUS_LABEL[sv]}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: 13 }}>
              <span style={{ fontSize: 12, color: enough ? "#A1A1AA" : "#fff", fontWeight: enough ? 400 : 700 }}>
                {counts.in} in{enough ? " · good to go" : ` · ${short} short`}
              </span>
              <span className="flex items-center" style={{ gap: 16 }}>
                {chat && (
                  <a href={chat} target="_blank" rel="noopener noreferrer" className="ccs-tap flex items-center"
                    style={{ gap: 5, textDecoration: "none", fontWeight: 700, fontSize: 12, fontFamily: F.body, letterSpacing: 0.2,
                      color: (!enough && myStatus !== "none") ? "#FF6452" : "#A1A1AA" }}>
                    <MessageCircle size={13} /> {meta.app}
                  </a>
                )}
                <button onClick={() => goTo("who")} className="ccs-tap" style={{ background: "none", border: "none",
                  cursor: "pointer", color: "#A1A1AA", fontWeight: 700, fontSize: 12, fontFamily: F.body, letterSpacing: 0.2 }}>Squad →</button>
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 18, fontSize: 14, color: C.inkSoft }}>Season complete — no upcoming matches.</div>
      )}

      {/* calm summary â sentence-case labels, no standing duplicate */}
      <div style={{ marginTop: 22 }}>
        {lastMatch && (() => {
          const gf = lastMatch.home === myTeam ? lastMatch.homeScore : lastMatch.awayScore;
          const ga = lastMatch.home === myTeam ? lastMatch.awayScore : lastMatch.homeScore;
          const res = gf > ga ? "W" : gf < ga ? "L" : "D";
          const o = lastMatch.home === myTeam ? lastMatch.away : lastMatch.home;
          return (
            <button onClick={() => onOpen(lastMatch.id)} className="ccs-tap" style={rowBtn}>
              <div className="flex items-center justify-between">
                <span style={rowLabel}>Last result</span>
                <span style={{ fontSize: 11.5, color: C.inkFaint }}>{fmtDate(lastMatch.date)}</span>
              </div>
              <div className="flex items-center justify-between" style={{ marginTop: 7 }}>
                <span style={rowValue}>
                  {lastMatch.homeScore}–{lastMatch.awayScore} <span style={{ color: C.inkFaint, fontWeight: 400 }}>vs {o}</span>
                </span>
                <FormPill r={res} />
              </div>
            </button>
          );
        })()}

        <button onClick={openProfile} className="ccs-tap" style={{ ...rowBtn, borderBottom: "none" }}>
          <div className="flex items-center justify-between">
            <span style={rowLabel}>Your season</span>
            <ChevronRight size={15} color={C.inkFaint} />
          </div>
          <div style={{ marginTop: 7 }}>
            {personal.games > 0 ? (
              <span style={rowValue}>
                {personal.goals} <span style={{ color: C.inkFaint, fontWeight: 400 }}>
                  goal{personal.goals === 1 ? "" : "s"} in {personal.games} game{personal.games === 1 ? "" : "s"}</span>
              </span>
            ) : (
              <span style={{ fontSize: 15, color: C.inkSoft }}>Season just kicked off</span>
            )}
          </div>
        </button>
      </div>

      {/* secondary, demoted: other roles */}
      <div style={{ marginTop: 26, paddingTop: 16, borderTop: `1px solid ${C.lineSoft}`,
        display: "flex", flexDirection: "column", gap: 12 }}>
        <button onClick={goRef} className="ccs-tap" style={{ background: "none", border: "none",
          cursor: "pointer", padding: 0, fontSize: 12.5, color: C.inkSoft, fontFamily: F.body, fontWeight: 500, textAlign: "left" }}>
          Also a referee in this league? View your assignments →
        </button>
        <button onClick={goAdmin} className="ccs-tap" style={{ background: "none", border: "none",
          cursor: "pointer", padding: 0, fontSize: 12.5, color: C.inkSoft, fontFamily: F.body, fontWeight: 500, textAlign: "left" }}>
          Match-day admin? Open the console →
        </button>
        <button onClick={goAssoc} className="ccs-tap" style={{ background: "none", border: "none",
          cursor: "pointer", padding: 0, fontSize: 12.5, color: C.inkSoft, fontFamily: F.body, fontWeight: 500, textAlign: "left" }}>
          Run the league? Open organizer tools →
        </button>
      </div>

      {switchOpen && (
        <div onClick={() => setSwitchOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(82vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Your teams</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>Switch the active team — Home, the table and Who&apos;s In follow it.</div>
            {myByClub.map(({ club: cl, teams }) => (
              <div key={cl.id} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 10, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint,
                  fontWeight: 600, marginBottom: 6 }}>
                  {cl.solo ? "Club" : cl.name}{cl.example ? " · example" : ""}
                </div>
                <div className="flex" style={{ flexDirection: "column", gap: 8 }}>
                  {teams.map((t) => {
                    const on = t === myTeam;
                    const d = divOfTeam(t);
                    return (
                      <button key={t} onClick={() => { switchTeam(t); setSwitchOpen(false); }}
                        className="ccs-tap flex items-center justify-between"
                        style={{ padding: "13px 16px", borderRadius: 12, cursor: "pointer", textAlign: "left",
                          background: on ? C.ink : "#FAFAF7", border: `1px solid ${on ? C.ink : C.line}` }}>
                        <span style={{ minWidth: 0 }}>
                          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: on ? "#fff" : C.ink, display: "block" }}>{t}</span>
                          <span style={{ fontSize: 11.5, color: on ? "rgba(255,255,255,0.7)" : C.inkFaint }}>
                            {cl.solo ? d.label : `${withinClubLabel(t)} · ${d.label}`}
                          </span>
                        </span>
                        {on && <Check size={16} color="#fff" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <FollowedTeams following={following} fixturesByDiv={fixturesByDiv} onOpenTeam={onOpenTeam} />
    </div>
  );
}

/* ============================ PLAYER PROFILE ============================ */
function ProfileView({ myTeam, myTeams = [], onOpenTeam, onFindClub, fixturesByDiv, onBack, onOpen, goalsStore, cardsByMatch = {}, profile = {}, setProfile, freeAgent = { active: false, note: "", leagues: [] }, setFreeAgent, onRoles }) {
  const kbInset = useKeyboardInset();
  const [editOpen, setEditOpen] = useState(false);

  const POSLABEL = { GK: "Goalkeeper", DEF: "Defender", MID: "Midfielder", FWD: "Forward" };
  const FOOT = { L: "Left foot", R: "Right foot", B: "Two-footed" };
  const name = profile.name || "You";
  const initials = (name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("") || "Y").toUpperCase();
  const posLabel = POSLABEL[profile.pos] || "Midfielder";
  const footLabel = FOOT[profile.foot] || null;
  const age = (() => { if (!profile.dob) return null; const t = Date.parse(profile.dob); if (isNaN(t)) return null; const a = Math.floor((Date.now() - t) / 31557600000); return a > 0 && a < 120 ? a : null; })();
  const team = profile.team || myTeams[0] || null;
  const teamDiv = team ? divOfTeam(team) : null;
  const isFriedman = team === "Friedman FC";

  const history = MARTIN_HISTORY;
  const totGames = history.reduce((s, h) => s + h.apps, 0);
  const totGoals = history.reduce((s, h) => s + h.goals, 0);
  const seasons = history.length;
  const honours = MARTIN_BADGES.filter((b) => b.honour).length;

  const setField = (k, v) => setProfile((p) => ({ ...p, [k]: v }));
  const onPhoto = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfile((p) => ({ ...p, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const Tot = ({ value, label, color }) => (
    <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 24, color: color || C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 9.5, color: C.inkFaint, marginTop: 5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 700 }}>{label}</div>
    </div>
  );

  return (
    <div className="ccs-up">
      {onBack && (
        <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Back
        </button>
      )}

      {/* HERO */}
      <div style={{ background: C.ink, borderRadius: 20, padding: "20px 18px", color: "#fff", position: "relative", overflow: "hidden" }}>
        <span style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", background: C.accent }} />
        <div className="flex items-center" style={{ gap: 15 }}>
          {profile.photo ? (
            <img src={profile.photo} alt="" style={{ width: 74, height: 74, borderRadius: 40, objectFit: "cover", flexShrink: 0, border: "2px solid rgba(255,255,255,0.18)" }} />
          ) : (
            <div style={{ width: 74, height: 74, borderRadius: 40, background: "#1C1C1C", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 26, color: "#fff" }}>{initials}</span>
            </div>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase", color: C.accent, fontWeight: 800 }}>{posLabel}</div>
            <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "3px 0 0", lineHeight: 1.05, color: "#fff", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</h2>
            <div style={{ fontSize: 12.5, color: "#A1A1AA", marginTop: 6 }}>
              {[footLabel, age ? "Age " + age : null].filter(Boolean).join("  ·  ")}
            </div>
          </div>
          <button onClick={() => setEditOpen(true)} className="ccs-tap" style={{ flexShrink: 0, alignSelf: "flex-start", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 9, cursor: "pointer", padding: "6px 11px", color: "#fff", fontWeight: 700, fontSize: 12, fontFamily: F.body }}>Edit</button>
        </div>
        {profile.favTeam && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
            <Star size={13} color={C.accent} fill={C.accent} />
            <span style={{ fontSize: 12.5, color: "#D4D4D8" }}>Supports <span style={{ color: "#fff", fontWeight: 700 }}>{profile.favTeam}</span></span>
          </div>
        )}
      </div>

      {/* PLAYS FOR */}
      {team && (
        <button onClick={() => onOpenTeam && onOpenTeam(team)} className="ccs-tap flex items-center justify-between w-full"
          style={{ marginTop: 12, background: "#fff", border: "1px solid " + C.line, borderRadius: 14, padding: "12px 14px", cursor: "pointer", textAlign: "left" }}>
          <span className="flex items-center" style={{ gap: 12, minWidth: 0 }}>
            {isFriedman ? (
              <img src={FRIEDMAN_LOGO} alt="" style={{ width: 38, height: 38, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
            ) : (
              <span style={{ width: 38, height: 38, borderRadius: 8, background: C.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{team.slice(0, 2).toUpperCase()}</span>
            )}
            <span style={{ minWidth: 0 }}>
              <span style={{ fontSize: 9.5, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>Plays for</span>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink, display: "block", marginTop: 1 }}>{team}</span>
              {teamDiv && <span style={{ fontSize: 11.5, color: C.inkFaint }}>{teamDiv.label}</span>}
            </span>
          </span>
          <ChevronRight size={18} color={C.inkFaint} style={{ flexShrink: 0 }} />
        </button>
      )}

      {/* CAREER TOTALS */}
      <div className="flex items-stretch" style={{ gap: 10, marginTop: 12, background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 14, padding: "16px 12px" }}>
        <Tot value={totGames} label="Games" />
        <span style={{ width: 1, background: C.line }} />
        <Tot value={totGoals} label="Goals" color={C.win} />
        <span style={{ width: 1, background: C.line }} />
        <Tot value={seasons} label="Seasons" />
        <span style={{ width: 1, background: C.line }} />
        <Tot value={honours} label="Honours" color={C.accent} />
      </div>

      {/* HONOURS & BADGES */}
      <div style={{ paddingTop: 24 }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 14 }}>
          <div style={eyebrow}>Honours &amp; badges</div>
          <div style={{ fontSize: 11.5, color: C.inkFaint, fontWeight: 600 }}>{MARTIN_BADGES.length} earned</div>
        </div>
        <div className="flex" style={{ flexWrap: "wrap", gap: 11 }}>
          {MARTIN_BADGES.map((b) => (
            <div key={b.key} style={{ width: "calc(50% - 5.5px)", boxSizing: "border-box", background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 16, padding: "16px 12px 13px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <img src={b.img} alt={b.title} style={{ width: 96, height: 96, objectFit: "contain", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.16))" }} />
              <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.ink, marginTop: 11 }}>{b.title}</div>
              <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 2 }}>{b.sub}</div>
              {b.honour && (
                <span style={{ marginTop: 8, fontSize: 8.5, letterSpacing: 1.2, textTransform: "uppercase", fontWeight: 800, color: C.accent, border: "1px solid " + C.accent, borderRadius: 20, padding: "2px 8px" }}>Honour</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CAREER HISTORY */}
      <div style={{ paddingTop: 26 }}>
        <div style={{ ...eyebrow, marginBottom: 12 }}>Career history</div>
        <div style={{ border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
          {history.map((h, i) => (
            <div key={h.season} className="flex items-center justify-between"
              style={{ padding: "13px 14px", gap: 10, borderTop: i === 0 ? "none" : "1px solid " + C.lineSoft, background: h.current ? "#FAFAF7" : h.honour ? "#FBF7EF" : "#fff" }}>
              <div style={{ minWidth: 0 }}>
                <div className="flex items-center" style={{ gap: 7 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14.5, color: C.ink }}>{h.season}</span>
                  {h.honour && <Star size={12} color={C.accent} fill={C.accent} />}
                  {h.current && <span style={{ fontSize: 8.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.info, border: "1px solid " + C.info, borderRadius: 4, padding: "1px 5px" }}>Now</span>}
                </div>
                <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 3 }}>{h.league} · {h.finish}{h.pos && !h.current ? " (" + ordinal(h.pos) + "/" + h.of + ")" : ""}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 16, color: C.win, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{h.goals}</div>
                <div style={{ fontSize: 9.5, color: C.inkFaint, marginTop: 3, letterSpacing: 0.4 }}>goals · {h.apps} apps</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 9, lineHeight: 1.5 }}>Sample career record for demonstration — not yet linked to live results.</div>
      </div>

      {/* CONTACT */}
      <div style={{ paddingTop: 26 }}>
        <div style={{ ...eyebrow, marginBottom: 12 }}>Contact</div>
        <div style={{ border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
          <a href={"mailto:" + (profile.email || "")} className="ccs-tap flex items-center justify-between" style={{ padding: "13px 14px", textDecoration: "none", color: "inherit" }}>
            <span style={{ minWidth: 0 }}>
              <span style={{ fontSize: 9.5, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>Email</span>
              <span style={{ fontSize: 14, color: C.ink, fontFamily: F.body, display: "block", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.email || "Add an email"}</span>
            </span>
            <ExternalLink size={15} color={C.inkFaint} style={{ flexShrink: 0 }} />
          </a>
          <a href={"tel:" + (profile.phone || "").replace(/[^0-9+]/g, "")} className="ccs-tap flex items-center justify-between" style={{ padding: "13px 14px", borderTop: "1px solid " + C.lineSoft, textDecoration: "none", color: "inherit" }}>
            <span style={{ minWidth: 0 }}>
              <span style={{ fontSize: 9.5, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>Phone</span>
              <span style={{ fontSize: 14, color: C.ink, fontFamily: F.body, display: "block", marginTop: 2 }}>{profile.phone || "Add a phone number"}</span>
            </span>
            <ExternalLink size={15} color={C.inkFaint} style={{ flexShrink: 0 }} />
          </a>
        </div>
        <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 9 }}>Placeholder contact details — tap Edit to update.</div>
      </div>

      {/* ROLES & ACCESS */}
      <button onClick={onRoles} className="ccs-tap flex items-center justify-between w-full"
        style={{ marginTop: 24, background: C.ink, color: "#fff", border: "none", borderRadius: 14, padding: "14px 16px", cursor: "pointer", textAlign: "left" }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>Roles &amp; access</span>
          <span style={{ fontSize: 12, color: "#A1A1AA", display: "block", marginTop: 3 }}>See every hat you wear, and switch between them.</span>
        </span>
        <ChevronRight size={18} color="#fff" style={{ flexShrink: 0 }} />
      </button>

      {/* OPEN TO OFFERS */}
      <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 14, border: "1px solid " + (freeAgent.active ? C.win : C.line), background: freeAgent.active ? "#F1FAF3" : "#FAFAF7" }}>
        <div className="flex items-center justify-between" style={{ gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14.5, color: C.ink }}>Open to offers</div>
            <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 2 }}>
              {freeAgent.active ? "Visible to managers looking for players." : "List yourself as available to other teams."}
            </div>
          </div>
          <button onClick={() => setFreeAgent && setFreeAgent((p) => ({ ...p, active: !p.active }))} className="ccs-tap"
            style={{ flexShrink: 0, width: 46, height: 28, borderRadius: 14, border: "none", cursor: "pointer", padding: 3, background: freeAgent.active ? C.win : C.cut, display: "flex", justifyContent: freeAgent.active ? "flex-end" : "flex-start" }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: "#fff", display: "block" }} />
          </button>
        </div>
      </div>

      {/* EDIT SHEET */}
      {editOpen && (
        <div onClick={() => setEditOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: "calc(88vh - " + kbInset + "px)", overflowY: "auto", transform: kbInset ? "translateY(-" + kbInset + "px)" : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 16px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 16 }}>Edit profile</div>
            <div className="flex items-center" style={{ gap: 14, marginBottom: 16 }}>
              {profile.photo ? (
                <img src={profile.photo} alt="" style={{ width: 56, height: 56, borderRadius: 40, objectFit: "cover" }} />
              ) : (
                <div style={{ width: 56, height: 56, borderRadius: 40, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 20, color: "#fff" }}>{initials}</span>
                </div>
              )}
              <label className="ccs-tap" style={{ cursor: "pointer", color: C.info, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>
                {profile.photo ? "Change photo" : "Upload photo"}
                <input type="file" accept="image/*" onChange={onPhoto} style={{ display: "none" }} />
              </label>
              {profile.photo && (
                <button onClick={() => setField("photo", "")} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 600, fontSize: 12.5, fontFamily: F.body }}>Remove</button>
              )}
            </div>
            {[["Name", "name", "Your name", "words"], ["Email", "email", "you@example.com", "off"], ["Phone", "phone", "(504) 555-0000", "off"], ["Home country", "country", "e.g. Argentina", "words"], ["Favorite team", "favTeam", "e.g. Boca Juniors", "words"]].map(([lbl, k, ph, cap]) => (
              <div key={k} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 5 }}>{lbl}</div>
                <input value={profile[k] || ""} onChange={(e) => setField(k, e.target.value)} placeholder={ph}
                  className="ccs-in" onFocus={focusScroll} autoCapitalize={cap === "words" ? "words" : "off"} autoCorrect="off" spellCheck={false} autoComplete="off" enterKeyHint="done"
                  inputMode={k === "phone" ? "tel" : k === "email" ? "email" : "text"}
                  style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11, border: "1px solid " + C.line, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
              </div>
            ))}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 5 }}>Date of birth</div>
              <input type="date" value={profile.dob || ""} onChange={(e) => setField("dob", e.target.value)} className="ccs-in" onFocus={focusScroll}
                style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11, border: "1px solid " + C.line, fontSize: 16, fontFamily: F.body, outline: "none", color: profile.dob ? C.ink : C.inkFaint }} />
            </div>
            <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 6 }}>Strong foot</div>
            <div className="flex" style={{ gap: 8, marginBottom: 18 }}>
              {[["L", "Left"], ["R", "Right"], ["B", "Both"]].map(([code, lbl]) => {
                const on = profile.foot === code;
                return (
                  <button key={code} onClick={() => setField("foot", code)} className="ccs-tap"
                    style={{ flex: 1, padding: "10px 0", borderRadius: 9, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12.5, border: "1px solid " + (on ? C.ink : C.line), background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>
                    {lbl}
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 6 }}>Position</div>
            <div className="flex" style={{ gap: 8, marginBottom: 18 }}>
              {["GK", "DEF", "MID", "FWD"].map((p) => {
                const on = (profile.pos || "MID") === p;
                return (
                  <button key={p} onClick={() => setField("pos", p)} className="ccs-tap"
                    style={{ flex: 1, padding: "10px 0", borderRadius: 9, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12.5, border: "1px solid " + (on ? C.ink : C.line), background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>
                    {p}
                  </button>
                );
              })}
            </div>
            <button onClick={() => setEditOpen(false)} className="ccs-tap"
              style={{ width: "100%", padding: "13px 0", borderRadius: 12, cursor: "pointer", background: C.ink, border: "none", color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14 }}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ PUBLIC PLAYER PROFILE ============================ */
function PublicProfileView({ player, team, fixturesByDiv, goalsStore, cardsByMatch = {}, profile = {}, onBack, onOpen }) {
  const div = divOfTeam(team);
  const fixtures = fixturesByDiv[div.id] || [];
  const isYou = !!player.you;
  const name = isYou ? (profile.name || "You") : player.name;
  const POSLABEL = { GK: "Goalkeeper", DEF: "Defender", MID: "Midfielder", FWD: "Forward" };
  const posCode = isYou ? (profile.pos || "MID") : (player.pos || "MID");
  const posLabel = POSLABEL[posCode] || "Player";
  const initials = (name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
  const palette = [C.ink, C.win, C.info, C.draw];
  const avColor = palette[hashStr(name) % palette.length];
  const standings = standingsFor(div, fixtures);
  const leaguePos = (standings.find((r) => r.team === team) || { pos: 0 }).pos;

  const recs = useMemo(() => {
    const played = fixtures.filter((f) => (f.home === team || f.away === team) && f.played).sort((a, b) => a.round - b.round);
    return played.map((f) => {
      const g = matchGoals(f, div, goalsStore);
      const side = f.home === team ? g.home : g.away;
      const goals = side.filter((x) => (isYou ? x.you : x.name === name)).length;
      const appeared = goals > 0 || mulberry32(hashStr(f.id + name + "app"))() < 0.82;
      const gf = f.home === team ? f.homeScore : f.awayScore;
      const ga = f.home === team ? f.awayScore : f.homeScore;
      return { f, mw: f.round, date: f.date, goals, appeared, opp: f.home === team ? f.away : f.home, res: gf > ga ? "W" : gf < ga ? "L" : "D" };
    });
  }, [fixtures, team, div, goalsStore, name, isYou]);

  const cardStats = useMemo(() => {
    let y = 0, r = 0;
    fixtures.filter((f) => f.home === team || f.away === team).forEach((f) => {
      (cardsByMatch[f.id] || []).forEach((c) => { if (isYou ? c.you : c.player === name) { if (c.color === "R") r++; else y++; } });
    });
    return { y, r };
  }, [fixtures, team, cardsByMatch, name, isYou]);

  const appearances = recs.filter((r) => r.appeared).length;
  const totalGoals = recs.reduce((s, r) => s + r.goals, 0);
  const form = recs.filter((r) => r.appeared).slice(-5).map((r) => r.res);
  const bestMatch = Math.max(0, ...recs.map((r) => r.goals));
  const everPresent = recs.length > 0 && appearances === recs.length;
  const scoredInWin = recs.some((r) => r.goals > 0 && r.res === "W");

  const badges = [
    { label: "Off the Mark", glyph: "1", color: C.win, earned: totalGoals >= 1 },
    { label: "Double Figures", glyph: "10", color: C.win, earned: totalGoals >= 10 },
    { label: "Goal Machine", glyph: "25", color: C.win, earned: totalGoals >= 25 },
    { label: "Brace", glyph: "2", color: C.win, earned: bestMatch >= 2 },
    { label: "Hat-trick Hero", glyph: "3", color: C.win, earned: bestMatch >= 3 },
    { label: "Match Winner", glyph: "W", color: C.ink, earned: scoredInWin },
    { label: "Veteran", glyph: "V", color: C.info, earned: appearances >= 20 },
    { label: "Centurion", glyph: "50", color: C.info, earned: appearances >= 50 },
    { label: "Ever-Present", glyph: "★", color: C.ink, earned: everPresent },
    { label: "Booked", glyph: "Y", color: C.draw, earned: cardStats.y >= 1 },
    { label: "Sent Off", glyph: "R", color: C.loss, earned: cardStats.r >= 1 },
    { label: "Clean Record", glyph: "✓", color: C.win, earned: appearances >= 5 && cardStats.y === 0 && cardStats.r === 0 },
  ];
  const earned = badges.filter((b) => b.earned);

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const Stat = ({ value, label, color }) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 26, color: color || C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 5, letterSpacing: 0.4, textTransform: "uppercase", fontWeight: 700 }}>{label}</div>
    </div>
  );

  return (
    <div className="ccs-up">
      {onBack && (
        <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
          border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Back
        </button>
      )}

      {/* hero */}
      <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
        <div className="flex items-center" style={{ gap: 15 }}>
          {isYou && profile.photo ? (
            <img src={profile.photo} alt="" style={{ width: 70, height: 70, borderRadius: 44, objectFit: "cover", flexShrink: 0, border: "2px solid #27272A" }} />
          ) : (
            <div style={{ width: 70, height: 70, borderRadius: 44, background: avColor, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #27272A" }}>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 24, color: "#fff" }}>{initials}</span>
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 23, margin: 0, lineHeight: 1.05, color: "#fff" }}>{name}</h2>
            <div style={{ fontSize: 12.5, color: "#A1A1AA", marginTop: 6 }}>{posLabel} · {team}</div>
            {isYou && (profile.country || profile.favTeam) && (
              <div style={{ fontSize: 11.5, color: "#71717A", marginTop: 3 }}>
                {[profile.country, profile.favTeam && `Supports ${profile.favTeam}`].filter(Boolean).join(" · ")}
              </div>
            )}
          </div>
        </div>
        {form.length > 0 && (
          <div className="flex items-center" style={{ gap: 4, marginTop: 16 }}>
            <span style={{ fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginRight: 4 }}>Form</span>
            {form.map((r, i) => <FormPill key={i} r={r} />)}
          </div>
        )}
      </div>

      {/* stat strip */}
      <div className="flex" style={{ gap: 12, marginTop: 20, paddingBottom: 18, borderBottom: `1px solid ${C.line}` }}>
        <Stat value={appearances} label="Games" />
        <Stat value={totalGoals} label="Goals" color={C.win} />
        <Stat value={cardStats.y} label="Yellow" color={cardStats.y ? C.draw : C.ink} />
        <Stat value={cardStats.r} label="Red" color={cardStats.r ? C.loss : C.ink} />
      </div>

      {/* badges */}
      <div style={{ padding: "18px 0", borderBottom: `1px solid ${C.line}` }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 13 }}>
          <div style={eyebrow}>Badges</div>
          <div style={{ fontSize: 11.5, color: C.inkFaint, fontWeight: 600 }}>{earned.length} earned</div>
        </div>
        {earned.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint }}>No badges yet.</div>
        ) : (
          <div className="flex" style={{ flexWrap: "wrap", gap: 9 }}>
            {earned.map((b, i) => (
              <div key={i} className="flex items-center" style={{ gap: 8, padding: "8px 12px 8px 8px", borderRadius: 10, background: "#FAFAF7", border: `1px solid ${C.line}` }}>
                <span style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, display: "flex", alignItems: "center",
                  justifyContent: "center", background: b.color, color: "#fff", fontFamily: F.display, fontWeight: 800, fontSize: 10.5 }}>{b.glyph}</span>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 12.5, color: C.ink }}>{b.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* recent */}
      <div style={{ paddingTop: 16 }}>
        <div style={{ ...eyebrow, marginBottom: 4 }}>Recent</div>
        {[...recs].reverse().slice(0, 6).map((r) => (
          <button key={r.f.id} onClick={() => onOpen && onOpen(r.f.id)} className="ccs-row ccs-tap w-full"
            style={{ background: "none", border: "none", borderBottom: `1px solid ${C.lineSoft}`, cursor: "pointer", textAlign: "left", display: "block", padding: "12px 4px" }}>
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15, color: C.ink }}>
                <span style={{ color: C.inkFaint, fontWeight: 500 }}>vs </span>{r.opp}
              </span>
              <FormPill r={r.res} />
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: 4 }}>
              <span style={{ fontSize: 11.5, color: C.inkFaint }}>MW{r.mw} · {fmtDate(r.date)} · {r.f.homeScore}–{r.f.awayScore}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: !r.appeared ? C.inkFaint : r.goals > 0 ? C.win : C.inkFaint }}>
                {!r.appeared ? "DNP" : r.goals > 0 ? `${r.goals} goal${r.goals > 1 ? "s" : ""}` : "Played"}
              </span>
            </div>
          </button>
        ))}
        {recs.length === 0 && <div style={{ fontSize: 14, color: C.inkFaint, padding: "8px 0" }}>No matches played yet.</div>}
      </div>
    </div>
  );
}

/* ============================ MATCH CENTRE ============================ */
function MatchCentre({ match, div, myTeam, rsvp, applyScore, onBack, goToWho, cards, onAddCard, onRemoveCard, goalsStore, onPlayer, venue }) {
  const [edit, setEdit] = useState(null);
  const goals = useMemo(() => matchGoals(match, div, goalsStore), [match.id, match.homeScore, match.awayScore, div, goalsStore]);
  const involvesMe = match.home === myTeam || match.away === myTeam;
  const homeEmph = (t) => t === myTeam;
  const big = (t) => ({ fontFamily: F.display, fontWeight: 800, fontSize: 18, lineHeight: 1.2,
    color: homeEmph(t) ? C.accent : C.ink });
  const num = { fontFamily: F.display, fontWeight: 800, fontSize: 42, color: C.ink, fontVariantNumeric: "tabular-nums" };

  const save = () => { applyScore(div.id, match.id, edit.h, edit.a); setEdit(null); };

  return (
    <div className="ccs-up">
      <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
        border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0 }}>
        <ArrowLeft size={15} /> Back
      </button>

      <div className="flex items-baseline" style={{ gap: 8, marginTop: 16 }}>
        <span style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
          color: C.inkFaint, fontWeight: 600 }}>Matchweek {match.round} · {fmtDate(match.date)}</span>
        <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
          color: match.played ? C.inkFaint : C.accent, marginLeft: "auto" }}>
          {match.played ? "Full time" : "Upcoming"}</span>
      </div>

      {/* scoreline */}
      <div className="flex items-center" style={{ gap: 14, marginTop: 18, paddingBottom: 18,
        borderBottom: `1px solid ${C.line}` }}>
        <div style={{ flex: 1, textAlign: "right" }}><div style={big(match.home)}>{match.home}</div></div>
        <div style={{ minWidth: 96, display: "flex", justifyContent: "center" }}>
          {edit ? (
            <div className="flex items-center" style={{ gap: 8 }}>
              <ScoreInput value={edit.h} onChange={(v) => setEdit({ ...edit, h: v })} />
              <span style={{ color: C.inkFaint }}>–</span>
              <ScoreInput value={edit.a} onChange={(v) => setEdit({ ...edit, a: v })} />
            </div>
          ) : match.played ? (
            <button onClick={() => setEdit({ h: String(match.homeScore), a: String(match.awayScore) })}
              className="ccs-tap ccs-score flex items-center" style={{ gap: 10, background: "none",
                border: "none", cursor: "pointer", color: C.ink }}>
              <span style={num}>{match.homeScore}</span>
              <span style={{ color: C.inkFaint, fontSize: 16 }}>–</span>
              <span style={num}>{match.awayScore}</span>
            </button>
          ) : (
            <button onClick={() => setEdit({ h: "", a: "" })} className="ccs-tap ccs-time"
              style={{ background: "none", border: "none", cursor: "pointer",
                fontFamily: F.display, fontWeight: 700, fontSize: 18, color: C.inkSoft }}>
              {match.time}
            </button>
          )}
        </div>
        <div style={{ flex: 1, textAlign: "left" }}><div style={big(match.away)}>{match.away}</div></div>
      </div>

      {edit && (
        <div className="flex" style={{ justifyContent: "center", gap: 18, marginTop: 12 }}>
          <button onClick={save} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer",
            color: C.accent, fontWeight: 700, fontSize: 14, fontFamily: F.body }}>Save result</button>
          <button onClick={() => setEdit(null)} className="ccs-tap" style={{ background: "none", border: "none",
            cursor: "pointer", color: C.inkFaint, fontWeight: 600, fontSize: 14, fontFamily: F.body }}>Cancel</button>
        </div>
      )}

      {venue && <div style={{ marginTop: 18 }}><VenueCard venue={venue} /></div>}

      {match.played ? (
        <>
        <div style={{ marginTop: 22 }}>
          <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
            color: C.inkFaint, fontWeight: 600, textAlign: "center", marginBottom: 14 }}>Goals</div>
          {match.homeScore + match.awayScore === 0 ? (
            <div style={{ textAlign: "center", fontSize: 14, color: C.inkFaint }}>Goalless draw</div>
          ) : (
            <div className="flex" style={{ gap: 0 }}>
              <div style={{ flex: 1, textAlign: "right", paddingRight: 16,
                borderRight: `1px solid ${C.line}` }}>
                {goals.home.length === 0 ? <span style={{ color: C.inkFaint, fontSize: 13 }}>—</span> :
                  goals.home.map((g, i) => <GoalLine key={i} g={g} align="right" onClick={onPlayer ? () => onPlayer({ name: g.name, you: g.you }, match.home) : null} />)}
              </div>
              <div style={{ flex: 1, textAlign: "left", paddingLeft: 16 }}>
                {goals.away.length === 0 ? <span style={{ color: C.inkFaint, fontSize: 13 }}>—</span> :
                  goals.away.map((g, i) => <GoalLine key={i} g={g} align="left" onClick={onPlayer ? () => onPlayer({ name: g.name, you: g.you }, match.away) : null} />)}
              </div>
            </div>
          )}
        </div>
        <DisciplineSection match={match} div={div} cards={cards}
          onAddCard={onAddCard} onRemoveCard={onRemoveCard} />
        </>
      ) : involvesMe ? (
        <MatchWhoSummary match={match} div={div} myTeam={myTeam} rsvp={rsvp} goToWho={goToWho} />
      ) : (
        <div style={{ marginTop: 22, textAlign: "center", fontSize: 13, color: C.inkSoft }}>
          Kicks off {match.time}. Tap the time above to enter a result.
        </div>
      )}
    </div>
  );
}
function GoalLine({ g, align, onClick }) {
  const min = g.minute == null ? null : <span style={{ color: C.inkFaint, fontFamily: F.body, fontSize: 12, fontWeight: 500 }}>{g.minute}'</span>;
  const clickable = onClick && !g.unattributed;
  const nm = (
    <button onClick={clickable ? onClick : undefined} disabled={!clickable} className="ccs-tap"
      style={{ background: "none", border: "none", padding: 0, cursor: clickable ? "pointer" : "default",
        color: g.unattributed ? C.inkFaint : (g.you ? C.accent : C.ink), fontStyle: g.unattributed ? "italic" : "normal",
        fontFamily: F.display, fontWeight: g.you ? 700 : 500, fontSize: 14,
        textDecoration: clickable ? "underline" : "none", textDecorationColor: C.cut, textUnderlineOffset: 3 }}>
      {g.name}
    </button>
  );
  return (
    <div style={{ fontSize: 14, padding: "3px 0", display: "flex", alignItems: "baseline", gap: 6,
      justifyContent: align === "right" ? "flex-end" : "flex-start" }}>
      {align === "right" ? <>{nm} {min}</> : <>{min} {nm}</>}
    </div>
  );
}
function MatchWhoSummary({ match, div, myTeam, rsvp, goToWho }) {
  const { counts } = squadCounts(myTeam, div, rsvp);
  const short = div.min - counts.in;
  const enough = short <= 0;
  return (
    <div style={{ marginTop: 22, padding: "18px", borderRadius: 14, border: `1px solid ${C.line}` }}>
      <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
        color: C.inkFaint, fontWeight: 600 }}>Your squad</div>
      <div className="flex items-end justify-between" style={{ marginTop: 10 }}>
        <div>
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 30, color: C.ink,
            fontVariantNumeric: "tabular-nums" }}>{counts.in}</span>
          <span style={{ fontSize: 14, color: C.inkSoft }}> in · {counts.maybe} maybe</span>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4, color: enough ? C.ink : C.accent }}>
            {enough ? "Good to go" : `Short ${short} to field a side`}
          </div>
        </div>
        <button onClick={goToWho} className="ccs-tap" style={{ background: "none", border: "none",
          cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>
          Open Who’s In →
        </button>
      </div>
    </div>
  );
}

/* ============================ REFEREE ============================ */
function RefView({ fixturesByDiv, myTeam, refState, setRefState, onOpen, onExit, onLive, assignments, setAssignments, onProfile, profile = {} }) {
  const FEE = 25;
  const me = "You";
  const displayName = profile.name || "Referee";
  const firstName = displayName.trim().split(/\s+/)[0] || "Referee";

  // aggregate fixtures across every league
  const allFx = DIVISIONS.flatMap((d) => (fixturesByDiv[d.id] || []).map((f) => ({ ...f, divLabel: d.label, divId: d.id })));
  const a = (f) => assignments[f.id];
  const dk = (f) => { const t = Date.parse(f.date); return isNaN(t) ? f.round * 864e5 + 1e12 : t; };

  const mine = allFx.filter((f) => a(f) && a(f).ref === me);
  const upcoming = mine.filter((f) => a(f).status === "accepted" && !f.played).sort((x, y) => dk(x) - dk(y));
  const done = mine.filter((f) => f.played).sort((x, y) => dk(y) - dk(x));
  const offered = allFx.filter((f) => a(f) && a(f).ref === me && a(f).status === "offered" && !f.played);
  const unassigned = allFx.filter((f) => !a(f) && !f.played).sort((x, y) => dk(x) - dk(y));
  const openAll = [...offered.map((f) => ({ f, kind: "offer" })), ...unassigned.map((f) => ({ f, kind: "open" }))]
    .sort((p, q) => dk(p.f) - dk(q.f));
  const openShown = openAll.slice(0, 6);

  const pickUp = (f) => setAssignments((p) => ({ ...p, [f.id]: { ref: me, status: "accepted", origin: "picked" } }));
  const setOffer = (f, v) => setAssignments((p) => ({ ...p, [f.id]: { ...p[f.id], status: v } }));

  const paidOf = (f) => mulberry32(hashStr(f.id + "pay"))() < 0.6;
  const earned = done.filter((f) => paidOf(f)).length * FEE;
  const pending = done.filter((f) => !paidOf(f)).length * FEE;
  const scheduled = upcoming.length * FEE;
  const nudged = (f) => refState["nudge:" + f.id];
  const nudge = (f) => setRefState((p) => ({ ...p, ["nudge:" + f.id]: true }));

  const eyebrow = { fontSize: 10.5, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const teamLine = { fontFamily: F.display, fontWeight: 600, fontSize: 15, color: C.ink };
  const sub = { fontSize: 11.5, color: C.inkFaint, marginTop: 3 };
  const sectionHead = (label, count) => (
    <div className="flex items-center justify-between" style={{ paddingBottom: 8, borderBottom: "1px solid " + C.line, marginBottom: 4 }}>
      <span style={eyebrow}>{label}</span>
      {count != null && <span style={{ fontSize: 12, color: C.inkFaint, fontVariantNumeric: "tabular-nums" }}>{count}</span>}
    </div>
  );
  const GameMeta = ({ f }) => (
    <span style={{ minWidth: 0 }}>
      <span style={teamLine}>{f.home} <span style={{ color: C.inkFaint, fontWeight: 500 }}>v</span> {f.away}</span>
      <span style={{ ...sub, display: "block" }}>{f.divLabel} · {fmtDate(f.date)} · {f.time}{f.field ? " · " + f.field : ""}</span>
    </span>
  );

  return (
    <div className="ccs-up">
      <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
        <button onClick={onExit} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0 }}>
          <ArrowLeft size={15} /> Player view
        </button>
        <button onClick={onProfile} className="ccs-tap" style={{ background: C.ink, color: "#fff", border: "none", cursor: "pointer", padding: "8px 13px", borderRadius: 9, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>
          Referee profile
        </button>
      </div>

      <div style={eyebrow}>Referee</div>
      <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 26, margin: "5px 0 0", lineHeight: 1.05 }}>{firstName}&rsquo;s whistle</h2>

      {/* stat band */}
      <div className="flex items-stretch" style={{ gap: 10, marginTop: 16, background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 14, padding: "15px 12px" }}>
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{done.length}</div>
          <div style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginTop: 5 }}>Officiated</div>
        </div>
        <span style={{ width: 1, background: C.line }} />
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{upcoming.length}</div>
          <div style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginTop: 5 }}>Upcoming</div>
        </div>
        <span style={{ width: 1, background: C.line }} />
        <div style={{ flex: 1, textAlign: "center" }}>
          <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: C.accent, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{openAll.length}</div>
          <div style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginTop: 5 }}>Open</div>
        </div>
      </div>

      {/* OPEN — needs a referee */}
      <div style={{ marginTop: 24 }}>
        {sectionHead("Needs a referee", openAll.length)}
        {openShown.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "12px 4px" }}>Nothing open right now — every upcoming game has a referee.</div>
        ) : openShown.map(({ f, kind }) => (
          <div key={f.id} style={{ padding: "13px 4px", borderBottom: "1px solid " + C.lineSoft }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <GameMeta f={f} />
              <span style={{ flexShrink: 0, textAlign: "right" }}>
                {kind === "offer"
                  ? <span style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.accent, background: "#FEF2F0", borderRadius: 5, padding: "3px 7px" }}>Offered to you</span>
                  : <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>${FEE}</span>}
              </span>
            </div>
            {kind === "offer" ? (
              <div className="flex" style={{ gap: 8, marginTop: 11 }}>
                <button onClick={() => setOffer(f, "accepted")} className="ccs-tap" style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Accept · ${FEE}</button>
                <button onClick={() => setOffer(f, "declined")} className="ccs-tap" style={{ flex: 1, padding: "9px 0", borderRadius: 10, cursor: "pointer", border: "1px solid " + C.line, background: "#fff", color: C.inkSoft, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Decline</button>
              </div>
            ) : (
              <button onClick={() => pickUp(f)} className="ccs-tap flex items-center justify-center" style={{ width: "100%", marginTop: 11, gap: 7, padding: "9px 0", borderRadius: 10, cursor: "pointer", border: "1px solid " + C.ink, background: "#fff", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>
                <Plus size={15} /> Pick up this game
              </button>
            )}
          </div>
        ))}
        {openAll.length > openShown.length && (
          <div style={{ fontSize: 11.5, color: C.inkFaint, padding: "10px 4px 0" }}>+ {openAll.length - openShown.length} more open across your leagues</div>
        )}
      </div>

      {/* UPCOMING — games I chose */}
      <div style={{ marginTop: 26 }}>
        {sectionHead("Your upcoming games", upcoming.length)}
        {upcoming.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "12px 4px" }}>No games on your slate yet — pick one up above.</div>
        ) : upcoming.map((f) => (
          <button key={f.id} onClick={() => onLive(f.id)} className="ccs-row ccs-tap" style={{ width: "100%", background: "none", border: "none", borderBottom: "1px solid " + C.lineSoft, cursor: "pointer", textAlign: "left", display: "block", padding: "13px 4px" }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <GameMeta f={f} />
              <span style={{ flexShrink: 0, textAlign: "right" }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.ink, display: "block" }}>Centre</span>
                <span style={sub}>${FEE} · to file</span>
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* THIS SEASON — completed */}
      <div style={{ marginTop: 26 }}>
        {sectionHead("Games this season", done.length)}
        {done.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "12px 4px" }}>No completed games yet this season.</div>
        ) : done.map((f) => (
          <button key={f.id} onClick={() => onLive(f.id)} className="ccs-row ccs-tap" style={{ width: "100%", background: "none", border: "none", borderBottom: "1px solid " + C.lineSoft, cursor: "pointer", textAlign: "left", display: "block", padding: "13px 4px" }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <GameMeta f={f} />
              <span style={{ flexShrink: 0, textAlign: "right" }}>
                <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 16, color: C.ink, fontVariantNumeric: "tabular-nums", display: "block" }}>{f.homeScore}–{f.awayScore}</span>
                <span style={{ ...sub, color: paidOf(f) ? C.inkFaint : C.accent }}>{paidOf(f) ? "filed · paid" : "filed · unpaid"}</span>
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* PAYMENTS */}
      <div style={{ marginTop: 26 }}>
        {sectionHead("Payments")}
        <div className="flex" style={{ gap: 10, marginTop: 14 }}>
          <div style={{ flex: 1, background: C.ink, borderRadius: 14, padding: "15px 16px", color: "#fff" }}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 28, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>${earned}</div>
            <div style={{ fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: "#A1A1AA", fontWeight: 700, marginTop: 6 }}>Earned this season</div>
          </div>
          <div style={{ flex: 1, border: "1px solid " + C.line, borderRadius: 14, padding: "15px 16px" }}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 28, color: pending ? C.accent : C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>${pending}</div>
            <div style={{ fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginTop: 6 }}>Pending</div>
          </div>
        </div>
        <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 10 }}>${scheduled} scheduled across {upcoming.length} upcoming game{upcoming.length === 1 ? "" : "s"} · ${FEE} per match</div>
        <div style={{ marginTop: 14 }}>
          {done.map((f) => {
            const paid = paidOf(f);
            return (
              <div key={f.id} className="flex items-center justify-between" style={{ padding: "11px 4px", borderBottom: "1px solid " + C.lineSoft }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 500, fontSize: 14.5, color: C.ink }}>{f.home} <span style={{ color: C.inkFaint }}>v</span> {f.away}</span>
                  <span style={{ ...sub, display: "block" }}>{fmtDate(f.date)} · ${FEE}</span>
                </span>
                {paid ? (
                  <span style={{ fontSize: 12, fontWeight: 700, color: C.win, flexShrink: 0 }}>Paid</span>
                ) : nudged(f) ? (
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.inkFaint, flexShrink: 0 }}>Reminded</span>
                ) : (
                  <button onClick={() => nudge(f)} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "1px solid " + C.line, borderRadius: 8, padding: "4px 10px", cursor: "pointer", fontFamily: F.body, fontWeight: 600, fontSize: 12, color: C.ink }}>Pending · remind</button>
                )}
              </div>
            );
          })}
          {done.length === 0 && <div style={{ fontSize: 13, color: C.inkFaint, padding: "4px" }}>Payments appear here once you file completed games.</div>}
        </div>
      </div>

      <p style={{ color: C.inkFaint, fontSize: 12, marginTop: 24, lineHeight: 1.6 }}>
        Pick up open games, then tap any game to open the match and file the result. Prototype — assignments and payments are seeded and reset on reload.
      </p>
    </div>
  );
}

/* ============================ DISCIPLINE (cards) ============================ */
const AMBER = "#B45309";
function CardChip({ color }) {
  return (
    <span style={{ width: 9, height: 13, borderRadius: 2, display: "inline-block", flexShrink: 0,
      background: color === "R" ? C.accent : AMBER,
      border: color === "R" ? "none" : "1px solid rgba(0,0,0,0.14)" }} />
  );
}
function CardLine({ c, align, onClick }) {
  const name = (
    <span style={{ fontFamily: F.display, fontWeight: c.you ? 700 : 500, fontSize: 14,
      color: c.you ? C.accent : C.ink }}>{c.player}</span>
  );
  const min = <span style={{ color: C.inkFaint, fontFamily: F.body, fontSize: 12 }}>{c.minute}'</span>;
  const chip = <CardChip color={c.color} />;
  return (
    <button onClick={onClick} className="ccs-tap" style={{ background: "none", border: "none",
      cursor: "pointer", padding: "3px 0", display: "flex", alignItems: "center", gap: 7,
      justifyContent: align === "right" ? "flex-end" : "flex-start", width: "100%" }}>
      {align === "right" ? <>{name} {min} {chip}</> : <>{chip} {min} {name}</>}
    </button>
  );
}
function DisciplineSection({ match, div, cards, onAddCard, onRemoveCard }) {
  const [adding, setAdding] = useState(false);
  const homeRoster = useMemo(() => rosterFor(match.home, div.min + 5), [match.home, div]);
  const awayRoster = useMemo(() => rosterFor(match.away, div.min + 5), [match.away, div]);
  const [team, setTeam] = useState("home");
  const [player, setPlayer] = useState(homeRoster[0].name);
  const [color, setColor] = useState("Y");
  const [minute, setMinute] = useState("");

  const switchTeam = (t) => { setTeam(t); setPlayer((t === "home" ? homeRoster : awayRoster)[0].name); };
  const roster = team === "home" ? homeRoster : awayRoster;
  const submit = () => {
    onAddCard({ team, player, color, minute: Math.max(1, Math.min(div.len, parseInt(minute, 10) || 1)) });
    setAdding(false); setMinute(""); setColor("Y");
  };

  const home = cards.filter((c) => c.team === "home").sort((a, b) => a.minute - b.minute);
  const away = cards.filter((c) => c.team === "away").sort((a, b) => a.minute - b.minute);

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint,
    fontWeight: 600, textAlign: "center", marginBottom: 14 };
  const seg = (on) => ({ flex: 1, padding: "8px 0", borderRadius: 9, cursor: "pointer",
    fontFamily: F.body, fontWeight: 600, fontSize: 13, border: `1px solid ${on ? C.ink : C.line}`,
    background: on ? C.ink : "#fff", color: on ? "#fff" : C.inkSoft });

  return (
    <div style={{ marginTop: 26, paddingTop: 20, borderTop: `1px solid ${C.line}` }}>
      <div style={eyebrow}>Discipline</div>

      {cards.length === 0 && !adding ? (
        <div style={{ textAlign: "center", fontSize: 14, color: C.inkFaint }}>No cards</div>
      ) : cards.length > 0 ? (
        <div className="flex" style={{ gap: 0 }}>
          <div style={{ flex: 1, textAlign: "right", paddingRight: 16, borderRight: `1px solid ${C.line}` }}>
            {home.length === 0 ? <span style={{ color: C.inkFaint, fontSize: 13 }}>—</span> :
              home.map((c) => <CardLine key={c.id} c={c} align="right" onClick={() => onRemoveCard(c.id)} />)}
          </div>
          <div style={{ flex: 1, textAlign: "left", paddingLeft: 16 }}>
            {away.length === 0 ? <span style={{ color: C.inkFaint, fontSize: 13 }}>—</span> :
              away.map((c) => <CardLine key={c.id} c={c} align="left" onClick={() => onRemoveCard(c.id)} />)}
          </div>
        </div>
      ) : null}

      {adding ? (
        <div style={{ marginTop: 16, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14 }}>
          <div className="flex" style={{ gap: 8 }}>
            <button onClick={() => switchTeam("home")} className="ccs-tap" style={seg(team === "home")}>{match.home}</button>
            <button onClick={() => switchTeam("away")} className="ccs-tap" style={seg(team === "away")}>{match.away}</button>
          </div>
          <div className="flex" style={{ gap: 8, marginTop: 10 }}>
            <select value={player} onChange={(e) => setPlayer(e.target.value)}
              style={{ flex: 1, padding: "9px 10px", borderRadius: 9, border: `1px solid ${C.line}`,
                background: "#fff", color: C.ink, fontFamily: F.body, fontSize: 14, outline: "none" }}>
              {roster.map((p) => <option key={p.id} value={p.name}>{p.name} · {p.pos}</option>)}
            </select>
            <button onClick={() => setColor("Y")} className="ccs-tap flex items-center justify-center"
              style={{ ...seg(color === "Y"), flex: "0 0 auto", padding: "8px 12px", gap: 6 }}>
              <CardChip color="Y" /> Yellow
            </button>
            <button onClick={() => setColor("R")} className="ccs-tap flex items-center justify-center"
              style={{ ...seg(color === "R"), flex: "0 0 auto", padding: "8px 12px", gap: 6 }}>
              <CardChip color="R" /> Red
            </button>
          </div>
          <div className="flex items-center" style={{ gap: 10, marginTop: 10 }}>
            <input className="ccs-num" type="number" inputMode="numeric" min={1} max={div.len}
              value={minute} onChange={(e) => setMinute(e.target.value)} placeholder="min"
              style={{ width: 64, padding: "9px 10px", borderRadius: 9, border: `1px solid ${C.line}`,
                background: "#fff", color: C.ink, fontFamily: F.body, fontSize: 14, outline: "none",
                fontVariantNumeric: "tabular-nums" }} />
            <span style={{ flex: 1 }} />
            <button onClick={() => { setAdding(false); setMinute(""); }} className="ccs-tap"
              style={{ background: "none", border: "none", cursor: "pointer", color: C.inkFaint,
                fontWeight: 600, fontSize: 13, fontFamily: F.body }}>Cancel</button>
            <button onClick={submit} className="ccs-tap"
              style={{ background: C.ink, border: "none", borderRadius: 9, cursor: "pointer",
                color: "#fff", fontWeight: 600, fontSize: 13, fontFamily: F.body, padding: "9px 16px" }}>Add</button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button onClick={() => setAdding(true)} className="ccs-tap"
            style={{ background: "none", border: `1px solid ${C.line}`, borderRadius: 9, cursor: "pointer",
              color: C.ink, fontWeight: 600, fontSize: 13, fontFamily: F.body, padding: "8px 16px" }}>
            + Add card
          </button>
        </div>
      )}

      {cards.length > 0 && (
        <div style={{ textAlign: "center", fontSize: 10.5, color: C.inkFaint, marginTop: 12 }}>
          Tap a card to remove it
        </div>
      )}
    </div>
  );
}

/* ============================ LIVE REF CONSOLE ============================ */
function LiveRefView({ match, div, goalsStore, cards, addGoal, removeGoal, updateGoal, addCard, removeCard, onBack }) {
  const kbInset = useKeyboardInset();
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [picker, setPicker] = useState(null); // { kind:'goal', team } | { kind:'card', color, team } | { kind:'assign', goalId, team }
  const [recordMinutes, setRecordMinutes] = useState(true);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const minute = Math.min(div.len, Math.floor(sec / 60) + 1);
  const mmss = String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");

  const list = goalsStore[match.id] || [];
  const hg = list.filter((g) => g.team === "home").length;
  const ag = list.filter((g) => g.team === "away").length;
  const rosterOf = (t) => rosterFor(t === "home" ? match.home : match.away, div.min + 5);

  const events = [
    ...list.map((g, i) => ({ ...g, kind: "goal", _i: i })),
    ...cards.map((c, i) => ({ ...c, kind: c.color === "R" ? "red" : "yellow", _i: i + 1000 })),
  ].sort((a, b) => {
    const ma = a.minute == null ? 1e9 : a.minute;
    const mb = b.minute == null ? 1e9 : b.minute;
    if (mb !== ma) return mb - ma;
    return (b._i || 0) - (a._i || 0);
  });

  const onPickPlayer = (p) => {
    if (picker.kind === "goal") addGoal({ team: picker.team, player: p ? p.name : null, you: p ? p.you : false, minute: recordMinutes ? minute : null, unattributed: !p });
    else if (picker.kind === "assign") updateGoal(picker.goalId, { player: p.name, you: p.you, unattributed: false });
    else addCard({ team: picker.team, player: p.name, you: p.you, color: picker.color, minute: recordMinutes ? minute : null });
    setPicker(null);
  };
  const undoLastGoal = (team) => {
    const last = [...list].reverse().find((g) => g.team === team);
    if (last) removeGoal(last.id);
  };
  const removeEvent = (e) => (e.kind === "goal" ? removeGoal(e.id) : removeCard(e.id));

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const GoalDot = () => <span style={{ width: 8, height: 8, borderRadius: 8, background: C.ink, display: "inline-block", flexShrink: 0 }} />;
  const pill = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
    padding: "9px 15px", borderRadius: 11, cursor: "pointer", background: "#fff",
    border: "1px solid " + C.line, color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5 };

  return (
    <div className="ccs-up">
      {/* top bar */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
          border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0 }}>
          <ArrowLeft size={15} /> Assignments
        </button>
        {running ? (
          <span className="flex items-center" style={{ gap: 6, fontSize: 10.5, fontWeight: 700, letterSpacing: 1,
            textTransform: "uppercase", color: C.accent }}>
            <span style={{ width: 7, height: 7, borderRadius: 9, background: C.accent }} /> Live
          </span>
        ) : (
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint }}>
            {sec > 0 ? "Paused" : "Not started"}
          </span>
        )}
      </div>

      {/* fixture line */}
      <div style={{ textAlign: "center", marginTop: 10, fontSize: 11.5, color: C.inkFaint, letterSpacing: 0.3 }}>
        Matchweek {match.round} · {match.field}
      </div>

      {/* clock card */}
      <div style={{ marginTop: 14, border: "1px solid " + C.line, borderRadius: 18, padding: "20px 18px 16px", textAlign: "center" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 44, color: C.ink,
          fontVariantNumeric: "tabular-nums", lineHeight: 1, opacity: recordMinutes ? 1 : 0.35 }}>{mmss}</div>
        <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 5 }}>
          {recordMinutes ? (running ? minute + "' of " + div.len + "'" : div.len + "-minute game") : "Manual timing — minutes off"}
        </div>
        <div className="flex" style={{ gap: 10, justifyContent: "center", marginTop: 15 }}>
          <button onClick={() => setRunning((r) => !r)} className="ccs-tap"
            style={{ padding: "11px 34px", borderRadius: 12, border: running ? "1px solid " + C.line : "none", cursor: "pointer",
              background: running ? "#fff" : C.ink, color: running ? C.ink : "#fff",
              fontFamily: F.body, fontWeight: 700, fontSize: 15 }}>
            {running ? "Pause" : sec > 0 ? "Resume" : "Start"}
          </button>
          <button onClick={() => { setRunning(false); setSec(0); }} className="ccs-tap"
            style={{ padding: "11px 18px", borderRadius: 12, cursor: "pointer", background: "#fff",
              border: "1px solid " + C.line, color: C.inkSoft, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
            Reset
          </button>
        </div>
        <div className="flex items-center justify-center" style={{ gap: 9, marginTop: 16, paddingTop: 14, borderTop: "1px solid " + C.lineSoft }}>
          <span style={{ fontSize: 11.5, color: C.inkFaint, fontWeight: 600 }}>Stamp minutes on events</span>
          <button onClick={() => setRecordMinutes((v) => !v)} aria-label="Record minutes" className="ccs-tap"
            style={{ width: 40, height: 23, borderRadius: 23, border: "none", cursor: "pointer", background: recordMinutes ? C.ink : C.cut, position: "relative", flexShrink: 0, transition: "background .2s" }}>
            <span style={{ position: "absolute", top: 3, left: recordMinutes ? 20 : 3, width: 17, height: 17, borderRadius: 17, background: "#fff", transition: "left .2s", boxShadow: "0 1px 2px rgba(0,0,0,.25)" }} />
          </button>
        </div>
      </div>

      {/* scoreboard */}
      <div className="flex items-start" style={{ marginTop: 22 }}>
        {[["home", match.home, hg], ["away", match.away, ag]].map(([side, nm, g], idx) => (
          <div key={side} style={{ flex: 1, textAlign: "center", padding: idx === 0 ? "0 14px 0 0" : "0 0 0 14px",
            borderRight: idx === 0 ? "1px solid " + C.line : "none" }}>
            <div style={{ fontFamily: F.display, fontWeight: 600, fontSize: 13, color: C.inkSoft,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nm}</div>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 50, lineHeight: 1, color: C.ink,
              fontVariantNumeric: "tabular-nums", margin: "6px 0 12px" }}>{g}</div>
            <button onClick={() => setPicker({ kind: "goal", team: side })} className="ccs-tap" style={pill}>
              <Plus size={15} /> Goal
            </button>
            <div style={{ height: 16, marginTop: 6 }}>
              {g > 0 && <button onClick={() => undoLastGoal(side)} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.inkFaint, fontSize: 11.5, fontWeight: 600, fontFamily: F.body }}>Undo last</button>}
            </div>
          </div>
        ))}
      </div>

      {/* cards */}
      <div className="flex items-center justify-center" style={{ gap: 9, marginTop: 6 }}>
        <button onClick={() => setPicker({ kind: "card", color: "Y", team: "home" })} className="ccs-tap" style={pill}>
          <CardChip color="Y" /> Yellow
        </button>
        <button onClick={() => setPicker({ kind: "card", color: "R", team: "home" })} className="ccs-tap" style={pill}>
          <CardChip color="R" /> Red
        </button>
      </div>

      {/* timeline */}
      <div style={{ marginTop: 26 }}>
        <div style={{ ...eyebrow, paddingBottom: 8, borderBottom: "1px solid " + C.line }}>Timeline</div>
        {events.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "16px 0", textAlign: "center" }}>
            Nothing logged yet.
          </div>
        ) : (
          events.map((e) => {
            const team = e.team === "home" ? match.home : match.away;
            return (
              <div key={e.id} className="flex items-center justify-between" style={{ padding: "11px 2px", borderBottom: "1px solid " + C.lineSoft }}>
                <span className="flex items-center" style={{ gap: 11, minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.inkSoft,
                    fontVariantNumeric: "tabular-nums", width: 26, flexShrink: 0 }}>{e.minute == null ? <span style={{ color: C.cut }}>–</span> : e.minute + "'"}</span>
                  {e.kind === "goal" ? <GoalDot /> : <CardChip color={e.kind === "red" ? "R" : "Y"} />}
                  <span style={{ minWidth: 0 }}>
                    <span style={{ fontFamily: F.display, fontWeight: e.you ? 700 : 500, fontSize: 14,
                      fontStyle: (e.kind === "goal" && !e.player) ? "italic" : "normal",
                      color: (e.kind === "goal" && !e.player) ? C.inkFaint : (e.you ? C.accent : C.ink) }}>{e.kind === "goal" ? (e.player || "Unknown") : e.player}</span>
                    <span style={{ fontSize: 12, color: C.inkFaint }}> · {team}</span>
                  </span>
                </span>
                <button onClick={() => removeEvent(e)} className="ccs-tap" style={{ background: "none", border: "none",
                  cursor: "pointer", color: C.cut, fontSize: 17, lineHeight: 1, padding: "0 4px" }}>×</button>
              </div>
            );
          })
        )}
      </div>

      {/* unassigned goals — reconcile after the game */}
      {(() => {
        const un = list.filter((g) => !g.player);
        if (!un.length) return null;
        return (
          <div style={{ marginTop: 22, border: "1px solid " + C.lineSoft, background: "#FCFBF7", borderRadius: 14, padding: "14px 15px" }}>
            <div style={{ ...eyebrow, color: C.draw }}>Unassigned · {un.length}</div>
            <div style={{ fontSize: 12, color: C.inkSoft, marginTop: 5, lineHeight: 1.5 }}>
              Check with the captain, then tap a goal to set the scorer.
            </div>
            <div style={{ marginTop: 11 }}>
              {un.map((g) => (
                <button key={g.id} onClick={() => setPicker({ kind: "assign", goalId: g.id, team: g.team })} className="ccs-tap flex items-center justify-between w-full"
                  style={{ background: "#fff", border: "1px solid " + C.line, borderRadius: 11, cursor: "pointer", textAlign: "left", padding: "11px 13px", marginBottom: 8 }}>
                  <span className="flex items-center" style={{ gap: 10, minWidth: 0 }}>
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13, color: C.inkSoft, fontVariantNumeric: "tabular-nums" }}>{g.minute == null ? "—" : g.minute + "'"}</span>
                    <GoalDot />
                    <span style={{ fontSize: 13, color: C.inkSoft, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <span style={{ fontStyle: "italic", color: C.inkFaint }}>Unknown</span> · {g.team === "home" ? match.home : match.away}
                    </span>
                  </span>
                  <span className="flex items-center" style={{ gap: 4, flexShrink: 0, color: C.accent, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Set <ChevronRight size={14} /></span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* finish */}
      <button onClick={onBack} className="ccs-tap"
        style={{ width: "100%", marginTop: 26, padding: "15px 0", borderRadius: 14, border: "none",
          cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 16 }}>
        Finish &amp; save · {hg}&ndash;{ag}
      </button>
      <p style={{ color: C.inkFaint, fontSize: 11.5, marginTop: 12, lineHeight: 1.6, textAlign: "center" }}>
        Everything you log updates the table and stats instantly. Prototype — resets on reload.
      </p>

      {/* bottom-sheet picker */}
      {picker && (
        <div onClick={() => setPicker(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100,
            display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: "calc(82vh - " + kbInset + "px)", overflowY: "auto", transform: kbInset ? "translateY(-" + kbInset + "px)" : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div className="flex items-center" style={{ gap: 8, marginBottom: 14 }}>
              {picker.kind === "card" && <CardChip color={picker.color} />}
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 18 }}>
                {picker.kind === "goal" ? "Goal · " + (picker.team === "home" ? match.home : match.away) :
                  picker.kind === "assign" ? "Set scorer · " + (picker.team === "home" ? match.home : match.away) :
                  (picker.color === "R" ? "Red" : "Yellow") + " card"}
              </span>
              {(() => {
                const am = picker.kind === "assign" ? (list.find((x) => x.id === picker.goalId) || {}).minute : (recordMinutes ? minute : null);
                return am == null ? null : <span style={{ marginLeft: "auto", fontSize: 13, color: C.inkFaint, fontVariantNumeric: "tabular-nums" }}>{am + "'"}</span>;
              })()}
            </div>

            {/* team toggle for cards */}
            {picker.kind === "card" && (
              <div className="flex" style={{ gap: 8, marginBottom: 14 }}>
                {["home", "away"].map((t) => {
                  const on = picker.team === t;
                  return (
                    <button key={t} onClick={() => setPicker((p) => ({ ...p, team: t }))} className="ccs-tap"
                      style={{ flex: 1, padding: "10px 0", borderRadius: 10, cursor: "pointer",
                        fontFamily: F.body, fontWeight: 600, fontSize: 13, border: "1px solid " + (on ? C.ink : C.line),
                        background: on ? C.ink : "#fff", color: on ? "#fff" : C.inkSoft, overflow: "hidden",
                        textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {t === "home" ? match.home : match.away}
                    </button>
                  );
                })}
              </div>
            )}

            {picker.kind === "goal" && (
              <>
                <button onClick={() => onPickPlayer(null)} className="ccs-tap"
                  style={{ width: "100%", padding: "15px 16px", borderRadius: 13, cursor: "pointer", background: C.ink, color: "#fff", border: "none", textAlign: "left", marginBottom: 14 }}>
                  <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16 }}>Unknown — set scorer later</div>
                  <div style={{ fontSize: 12, color: "#A1A1AA", marginTop: 3 }}>Logs the goal now; attribute it after the game.</div>
                </button>
                <div style={{ ...eyebrow, marginBottom: 10 }}>Or pick the scorer</div>
              </>
            )}
            <div className="flex" style={{ flexDirection: "column", gap: 8 }}>
              {rosterOf(picker.team).map((p) => (
                <button key={p.id} onClick={() => onPickPlayer(p)} className="ccs-tap flex items-center justify-between"
                  style={{ padding: "14px 16px", borderRadius: 12, cursor: "pointer", background: "#FAFAF7",
                    border: "1px solid " + C.line, textAlign: "left" }}>
                  <span style={{ fontFamily: F.display, fontWeight: p.you ? 700 : 600, fontSize: 16,
                    color: p.you ? C.accent : C.ink }}>{p.name}</span>
                  <span style={{ fontSize: 12, color: C.inkFaint, letterSpacing: 0.5 }}>{p.pos}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setPicker(null)} className="ccs-tap"
              style={{ width: "100%", marginTop: 14, padding: "12px 0", background: "none", border: "none",
                cursor: "pointer", color: C.inkFaint, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ LEAGUE ADMIN ============================ */
function AdminView({ fixturesByDiv, cardsByMatch, assignments, setAssignments, myTeam, onOpen, onExit }) {
  const kbInset = useKeyboardInset();
  const div = DIVISIONS.find((d) => d.teams.includes(myTeam)) || DIVISIONS[0];
  const fixtures = fixturesByDiv[div.id];
  const [assignFor, setAssignFor] = useState(null);
  const [regOverride, setRegOverride] = useState({});

  const totalRounds = Math.max(...fixtures.map((f) => f.round));
  const unplayed = fixtures.filter((f) => !f.played).map((f) => f.round);
  const currentRound = unplayed.length ? Math.min(...unplayed) : totalRounds;
  const week = fixtures.filter((f) => f.round === currentRound);

  const resultsIn = week.filter((f) => f.played).length;
  const needRef = week.filter((f) => !assignments[f.id]).length;

  const paidDefault = (t) => mulberry32(hashStr(t + "reg"))() < 0.78;
  const isPaid = (t) => (regOverride[t] !== undefined ? regOverride[t] : paidDefault(t));
  const toggleReg = (t) => setRegOverride((p) => ({ ...p, [t]: !isPaid(t) }));
  const unpaid = div.teams.filter((t) => !isPaid(t)).length;

  // suspensions derived from logged cards
  const tally = {};
  fixtures.forEach((f) => (cardsByMatch[f.id] || []).forEach((c) => {
    const club = c.team === "home" ? f.home : f.away;
    const k = club + "|" + c.player;
    (tally[k] = tally[k] || { club, player: c.player, you: c.you, y: 0, r: 0 });
    if (c.color === "R") tally[k].r++; else tally[k].y++;
  }));
  const suspended = Object.values(tally).filter((s) => s.r >= 1 || s.y >= 2)
    .map((s) => ({ ...s, red: s.r >= 1, reason: s.r >= 1 ? "Red card" : `${s.y} yellows` }))
    .sort((a, b) => (b.r - a.r) || (b.y - a.y));

  const assign = (refName) => {
    setAssignments((p) => ({ ...p, [assignFor]: {
      ref: refName, status: refName === "You" ? "offered" : "accepted",
      origin: refName === "You" ? "offer" : "direct" } }));
    setAssignFor(null);
  };

  const eyebrow = { fontSize: 10.5, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 600 };
  const sub = { fontSize: 12, color: C.inkFaint, marginTop: 3 };
  const sectionHead = { ...eyebrow, paddingBottom: 8, borderBottom: `1px solid ${C.line}`, marginTop: 26 };
  const stop = (e) => e.stopPropagation();
  const Mini = ({ value, label, accent }) => (
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 24, lineHeight: 1,
        color: accent ? C.accent : C.ink, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      <div style={{ fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", color: C.inkFaint,
        fontWeight: 600, marginTop: 5 }}>{label}</div>
    </div>
  );

  return (
    <div className="ccs-up">
      <button onClick={onExit} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
        border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Player view
      </button>

      <div style={eyebrow}>League admin</div>
      <h2 style={{ fontFamily: F.display, fontWeight: 700, fontSize: 25, letterSpacing: 0,
        margin: "5px 0 0", lineHeight: 1.05 }}>{div.label}</h2>
      <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 4 }}>Matchweek {currentRound} of {totalRounds}</div>

      {/* at a glance */}
      <div className="flex" style={{ gap: 14, marginTop: 20, paddingBottom: 20, borderBottom: `1px solid ${C.line}` }}>
        <Mini value={`${resultsIn}/${week.length}`} label="Results in" />
        <Mini value={needRef} label="Need a ref" accent={needRef > 0} />
        <Mini value={unpaid} label="Reg unpaid" />
      </div>

      {/* this week ops */}
      <div style={sectionHead}>This week · {fmtDate(week[0]?.date)}</div>
      {week.map((f) => {
        const as = assignments[f.id];
        return (
          <button key={f.id} onClick={() => onOpen(f.id)} className="ccs-row ccs-tap w-full"
            style={{ background: "none", border: "none", borderBottom: `1px solid ${C.lineSoft}`,
              cursor: "pointer", textAlign: "left", display: "block", padding: "13px 4px" }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <span style={{ minWidth: 0 }}>
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14.5, color: C.ink }}>
                  {f.home} <span style={{ color: C.inkFaint, fontWeight: 500 }}>v</span> {f.away}</span>
                <span style={{ ...sub, display: "block" }}>{f.time} · {f.field}</span>
              </span>
              <span style={{ flexShrink: 0, textAlign: "right" }}>
                <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15,
                  color: f.played ? C.ink : C.inkFaint, fontVariantNumeric: "tabular-nums" }}>
                  {f.played ? `${f.homeScore}–${f.awayScore}` : "—"}
                </div>
                {as ? (
                  <button onClick={(e) => { stop(e); setAssignFor(f.id); }} className="ccs-tap"
                    style={{ background: "none", border: "none", cursor: "pointer", marginTop: 4,
                      fontSize: 12, fontWeight: 600, color: as.ref === "You" ? C.accent : C.inkSoft, fontFamily: F.body }}>
                    {as.ref}{as.status === "offered" ? " (pending)" : ""}
                  </button>
                ) : (
                  <button onClick={(e) => { stop(e); setAssignFor(f.id); }} className="ccs-tap"
                    style={{ marginTop: 4, background: "none", border: `1px solid ${C.accent}`, borderRadius: 8,
                      padding: "3px 9px", cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.accent, fontFamily: F.body }}>
                    Assign ref
                  </button>
                )}
              </span>
            </div>
          </button>
        );
      })}

      {/* discipline */}
      <div style={sectionHead}>Discipline · suspensions</div>
      {suspended.length === 0 ? (
        <div style={{ fontSize: 14, color: C.inkFaint, padding: "13px 4px" }}>No suspensions — clean sheets all round.</div>
      ) : suspended.map((s, i) => (
        <div key={i} className="flex items-center justify-between" style={{ padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
          <span className="flex items-center" style={{ gap: 9, minWidth: 0 }}>
            <CardChip color={s.red ? "R" : "Y"} />
            <span style={{ minWidth: 0 }}>
              <span style={{ fontFamily: F.display, fontWeight: s.you ? 700 : 600, fontSize: 14.5,
                color: s.you ? C.accent : C.ink }}>{s.player}</span>
              <span style={{ fontSize: 12, color: C.inkFaint }}> · {s.club}</span>
            </span>
          </span>
          <span style={{ fontSize: 12, color: C.inkSoft, fontWeight: 500, flexShrink: 0 }}>{s.reason} · 1 match</span>
        </div>
      ))}

      {/* teams & registration */}
      <div style={sectionHead}>Teams & registration</div>
      {div.teams.map((t) => {
        const paid = isPaid(t);
        return (
          <div key={t} className="flex items-center justify-between" style={{ padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
            <span style={{ fontFamily: F.display, fontWeight: t === myTeam ? 700 : 500, fontSize: 14.5,
              color: t === myTeam ? C.accent : C.ink }}>{t}</span>
            {paid ? (
              <button onClick={() => toggleReg(t)} className="ccs-tap" style={{ background: "none", border: "none",
                cursor: "pointer", fontSize: 12, fontWeight: 600, color: C.inkFaint, fontFamily: F.body }}>Paid</button>
            ) : (
              <button onClick={() => toggleReg(t)} className="ccs-tap" style={{ background: "none",
                border: `1px solid ${C.line}`, borderRadius: 8, padding: "3px 10px", cursor: "pointer",
                fontSize: 12, fontWeight: 600, color: C.ink, fontFamily: F.body }}>Unpaid · mark paid</button>
            )}
          </div>
        );
      })}
      <div style={{ fontSize: 12.5, color: C.inkFaint, marginTop: 12 }}>
        {FREE_AGENTS.length} free agents waiting to be placed onto teams.
      </div>

      <p style={{ color: C.inkFaint, fontSize: 12, marginTop: 24, lineHeight: 1.6 }}>
        Assign a referee and it becomes an offer in their app. Suspensions are computed from logged cards —
        no separate list to maintain. Prototype — resets on reload.
      </p>

      {/* assign sheet */}
      {assignFor && (
        <div onClick={() => setAssignFor(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 17, marginBottom: 4 }}>Assign a referee</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>
              {(() => { const f = fixtures.find((x) => x.id === assignFor); return f ? `${f.home} v ${f.away} · ${f.time}` : ""; })()}
            </div>
            <div className="flex" style={{ flexDirection: "column", gap: 8 }}>
              {REFEREES.map((r) => (
                <button key={r} onClick={() => assign(r)} className="ccs-tap flex items-center justify-between"
                  style={{ padding: "14px 16px", borderRadius: 12, cursor: "pointer", background: "#FAFAF7",
                    border: `1px solid ${C.line}`, textAlign: "left" }}>
                  <span style={{ fontFamily: F.display, fontWeight: r === "You" ? 700 : 600, fontSize: 16,
                    color: r === "You" ? C.accent : C.ink }}>{r}</span>
                  <span style={{ fontSize: 12, color: C.inkFaint }}>{r === "You" ? "sends you an offer" : "auto-confirm"}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setAssignFor(null)} className="ccs-tap"
              style={{ width: "100%", marginTop: 14, padding: "12px 0", background: "none", border: "none",
                cursor: "pointer", color: C.inkFaint, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ TEAM (club page) ============================ */
/* ============================ CLUB (multi-team) ============================ */
function ApplySheet({ title, sub, teams, onClose, onSubmit }) {
  const kbInset = useKeyboardInset();
  const [mode, setMode] = useState("email");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const multi = teams && teams.length > 1;
  const [pref, setPref] = useState(multi ? "Any team" : (teams && teams[0]) || null);
  const ok = !!contactKind(contact);
  const lbl = { fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, margin: "6px 0 6px" };
  const inStyle = { width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11, border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink };
  const submit = () => { const k = contactKind(contact); if (!k) return; onSubmit({ contact: contact.trim(), ctype: k, note: note.trim(), pref }); };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
      <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22,
          padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto",
          transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
        <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{title}</div>
        {sub && <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>{sub}</div>}
        {multi && (
          <>
            <div style={lbl}>Preferred team</div>
            <div className="flex" style={{ flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {["Any team", ...teams].map((t) => {
                const on = pref === t;
                return <button key={t} onClick={() => setPref(t)} className="ccs-seg" style={{ padding: "8px 12px", borderRadius: 9, cursor: "pointer",
                  fontFamily: F.body, fontWeight: 700, fontSize: 12.5, border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>{t}</button>;
              })}
            </div>
          </>
        )}
        <div style={lbl}>Your contact</div>
        <div className="flex" style={{ gap: 6, marginBottom: 8 }}>
          {["email", "phone"].map((m) => { const on = mode === m;
            return <button key={m} onClick={() => setMode(m)} className="ccs-seg" style={{ flex: 1, padding: "9px 0", borderRadius: 9, cursor: "pointer",
              fontFamily: F.body, fontWeight: 700, fontSize: 13, textTransform: "capitalize", border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>{m}</button>; })}
        </div>
        <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={mode === "phone" ? "(504) 555-0142" : "name@email.com"}
          className="ccs-in" onFocus={focusScroll} type={mode === "phone" ? "tel" : "email"} inputMode={mode === "phone" ? "tel" : "email"}
          autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="next" style={inStyle} />
        <div style={{ fontSize: 11.5, color: contact.trim() && !contactKind(contact) ? C.accent : C.inkFaint, marginTop: 7, minHeight: 16 }}>
          {!contact.trim() ? "The manager uses this to reach you." : contactKind(contact) ? "Looks good." : "Enter a valid email or phone number."}
        </div>
        <div style={lbl}>Note (optional)</div>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Position, experience, availability"
          className="ccs-in" onFocus={focusScroll} autoCapitalize="sentences" enterKeyHint="done" style={inStyle} />
        <button disabled={!ok} onClick={submit} className="ccs-tap" style={{ width: "100%", marginTop: 14, padding: "13px 0", borderRadius: 12, border: "none",
          cursor: ok ? "pointer" : "default", background: ok ? C.ink : C.line, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14 }}>
          Send request
        </button>
      </div>
    </div>
  );
}
function ClubView({ clubId, fixturesByDiv, myTeams, activeTeam, onOpenTeam, onBack, toggleMyTeam, clubMeta = {}, setClubMeta, applications = {}, setApplications, profile = {}, setExtraPlayers, following = [], clubOwners = {}, claims = [], submitClaim, withdrawClaim }) {
  const kbInset = useKeyboardInset();
  const [edit, setEdit] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [ownClaimOpen, setOwnClaimOpen] = useState(false);
  const [ownContact, setOwnContact] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const base = CLUBS[clubId] || { id: clubId, name: clubId, solo: true };
  const meta = clubMeta[clubId] || {};
  const club = { ...base, ...meta };
  const teamsRaw = clubTeams(clubId);
  const isMine = teamsRaw.some((t) => myTeams.includes(t.team));
  const owned = (clubOwners[clubId] || []).length > 0;
  const ownerName = (clubOwners[clubId] || [])[0] || (CLUBS[clubId] && CLUBS[clubId].owner) || null;
  const myOwnClaim = (claims || []).find((c) => c.kind === "club" && c.target === clubId && c.you);
  const sendOwnClaim = () => { submitClaim && submitClaim({ kind: "club", target: clubId, role: "owner", contact: ownContact.trim() || undefined }); setOwnContact(""); setOwnClaimOpen(false); };
  const clubApps = (applications[clubId] || []);
  const myClubApp = clubApps.find((a) => a.you);
  const submitClubApp = (d) => { setApplications && setApplications((p) => ({ ...p, [clubId]: [...(p[clubId] || []),
    { id: "you-" + Date.now(), name: (profile && profile.name) || "You", pos: (profile && profile.pos) || "MID", contact: d.contact, ctype: d.ctype, note: d.note, pref: d.pref, you: true, status: "pending" }] })); setApplyOpen(false); };
  const acceptClubApp = (a) => {
    const target = (a.pref && a.pref !== "Any team") ? a.pref : (teamsRaw[0] && teamsRaw[0].team);
    if (target) setExtraPlayers && setExtraPlayers((p) => ({ ...p, [target]: [...(p[target] || []), { name: a.name, contact: a.contact || "", type: a.ctype || "", via: "application" }] }));
    setApplications && setApplications((p) => ({ ...p, [clubId]: (p[clubId] || []).filter((x) => x.id !== a.id) }));
  };
  const declineClubApp = (a) => setApplications && setApplications((p) => ({ ...p, [clubId]: (p[clubId] || []).filter((x) => x.id !== a.id) }));
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };

  // standings + form per team, ranked best-first
  const rows = teamsRaw.map((t) => {
    const d = DIVISIONS.find((x) => x.id === t.divId) || DIVISIONS[0];
    const standings = standingsFor(d, fixturesByDiv[t.divId]);
    const r = standings.find((x) => x.team === t.team) || { pos: 0, Pts: 0, W: 0, D: 0, L: 0, P: 0, GD: 0 };
    return { ...t, d, r, form: teamForm(t.team, fixturesByDiv[t.divId]) };
  }).sort((a, b) => (a.r.pos || 99) - (b.r.pos || 99));

  const bestFinish = Math.min(...rows.map((x) => x.r.pos || 99).concat([99]));
  const totW = rows.reduce((s2, x) => s2 + x.r.W, 0);
  const totP = rows.reduce((s2, x) => s2 + x.r.P, 0);
  const winRate = totP ? Math.round((totW / totP) * 100) : 0;
  const divLabels = [...new Set(teamsRaw.map((t) => t.divLabel))];

  const initials = (club.name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
  const palette = [C.win, C.info, C.accent, C.draw, C.ink2];
  const crestColor = palette[hashStr(club.name) % palette.length];

  const setMeta = (k, v) => setClubMeta && setClubMeta((p) => ({ ...p, [clubId]: { ...(p[clubId] || {}), [k]: v } }));
  const onCrest = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => setMeta("crest", rd.result); rd.readAsDataURL(f);
  };

  const Crest = ({ size }) => club.crest
    ? <img src={club.crest} alt="" style={{ width: size, height: size, borderRadius: 16, objectFit: "cover", flexShrink: 0, border: "2px solid #27272A" }} />
    : <div style={{ width: size, height: size, borderRadius: 16, background: crestColor, flexShrink: 0, display: "flex",
        alignItems: "center", justifyContent: "center", border: "2px solid #27272A" }}>
        <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: size * 0.34, color: "#fff" }}>{initials}</span>
      </div>;

  const Stat = ({ value, label, color }) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 24, color: color || C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 5, letterSpacing: 0.4, textTransform: "uppercase", fontWeight: 700 }}>{label}</div>
    </div>
  );

  return (
    <div className="ccs-up">
      {onBack && (
        <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
          border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Back
        </button>
      )}

      {/* club identity hero */}
      <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(157deg, #1E1E22 0%, #0A0A0A 60%)", borderRadius: 20, padding: 22, color: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,0.16)" }}>
        <div aria-hidden style={{ position: "absolute", top: -46, right: -34, width: 168, height: 168, borderRadius: 999, background: crestColor, opacity: 0.16, filter: "blur(40px)", pointerEvents: "none" }} />
        <div className="flex items-start justify-between" style={{ gap: 12, position: "relative" }}>
          <div className="flex items-center" style={{ gap: 15, minWidth: 0 }}>
            <Crest size={66} />
            <div style={{ minWidth: 0 }}>
              <div style={{ ...eyebrow, color: "#A1A1AA" }}>Club</div>
              <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "4px 0 0", lineHeight: 1.04, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{club.name}</h2>
              <div style={{ width: 30, height: 3, borderRadius: 2, background: C.accent, marginTop: 9 }} />
              <div style={{ fontSize: 12, color: "#A1A1AA", marginTop: 9 }}>
                {[club.founded ? `Est. ${club.founded}` : null, club.city].filter(Boolean).join(" · ") || "Crescent City Soccer"}
              </div>
            </div>
          </div>
          {isMine && (
            <button onClick={() => setEdit(true)} className="ccs-tap" style={{ flexShrink: 0, padding: "7px 13px", borderRadius: 9,
              border: "1px solid rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.06)", color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>
              Edit
            </button>
          )}
        </div>
        {(owned || club.manager) && (
          <div className="flex items-center justify-between" style={{ position: "relative", marginTop: 18, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.10)", gap: 10 }}>
            <span style={{ fontSize: 12, color: "#A1A1AA", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {owned ? "Owner" : "Manager"} · <span style={{ color: "#fff", fontWeight: 600 }}>{owned ? ownerName : club.manager}</span>
            </span>
            {owned && club.contact && (
              <button onClick={() => setContactOpen(true)} className="ccs-tap" style={{ flexShrink: 0, padding: "6px 13px", borderRadius: 9, border: "1px solid rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.06)", color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Contact</button>
            )}
          </div>
        )}
        <div className="flex" style={{ gap: 6, flexWrap: "wrap", marginTop: club.manager ? 12 : 18, position: "relative" }}>
          {divLabels.map((l) => (
            <span key={l} style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "#E4E4E7",
              padding: "5px 10px", borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)" }}>{l}</span>
          ))}
        </div>
      </div>

      {club.example && (
        <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 10, background: "#FAFAF7",
          border: `1px dashed ${C.line}`, fontSize: 12, color: C.inkFaint }}>
          Example club — placeholder data so multi-team clubs are visible. Share your real club&apos;s teams to replace it.
        </div>
      )}

      {!owned && (
        <div style={{ marginTop: 14 }}>
          {myOwnClaim ? (
            <div className="flex items-center justify-between" style={{ gap: 10, padding: "13px 15px", borderRadius: 12, background: "#FFFBEB", border: "1px solid #FDE68A" }}>
              <span style={{ fontSize: 12.5, color: C.draw, fontWeight: 600 }}>Ownership claim sent — the association will review it.</span>
              <button onClick={() => withdrawClaim && withdrawClaim(myOwnClaim.id)} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 12.5, fontFamily: F.body }}>Withdraw</button>
            </div>
          ) : (
            <button onClick={() => setOwnClaimOpen(true)} className="ccs-tap" style={{ width: "100%", padding: "13px", borderRadius: 12, border: `1px solid ${C.ink}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5 }}>
              Are you the club owner? Claim this club
            </button>
          )}
        </div>
      )}

      {contactOpen && club.contact && (
        <div onClick={() => setContactOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(82vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 2 }}>Contact {club.name}</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 16 }}>{club.contact.name}{club.contact.role ? ` \u00b7 ${club.contact.role}` : ""}</div>
            {club.contact.email && (
              <a href={"mailto:" + club.contact.email} className="ccs-tap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none", padding: "13px 14px", borderRadius: 12, border: `1px solid ${C.line}`, marginBottom: 10 }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>Email</span>
                  <span style={{ fontFamily: F.body, fontWeight: 600, color: C.ink, fontSize: 14 }}>{club.contact.email}</span>
                </span>
                <ExternalLink size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </a>
            )}
            {club.contact.phone && (
              <a href={"tel:" + club.contact.phone.replace(/[^0-9+]/g, "")} className="ccs-tap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none", padding: "13px 14px", borderRadius: 12, border: `1px solid ${C.line}` }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>Phone</span>
                  <span style={{ fontFamily: F.body, fontWeight: 600, color: C.ink, fontSize: 14 }}>{club.contact.phone}</span>
                </span>
                <ExternalLink size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </a>
            )}
          </div>
        </div>
      )}

      {ownClaimOpen && (
        <div onClick={() => setOwnClaimOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(82vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Claim: club owner</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 16 }}>{club.name} has no owner yet. The association manager verifies and approves claims.</div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Your contact (optional)</div>
            <input value={ownContact} onChange={(e) => setOwnContact(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="Email or phone so they can verify you"
              style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
            <button onClick={sendOwnClaim} className="ccs-tap" style={{ width: "100%", marginTop: 16, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>Submit claim</button>
          </div>
        </div>
      )}

      {/* club stats */}
      <div style={{ display: "flex", marginTop: 16, border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", background: "#fff" }}>
        {[{ v: teamsRaw.length, l: "Teams" }, { v: bestFinish < 99 ? ordinal(bestFinish) : "—", l: "Best finish" }, { v: totP ? `${winRate}%` : "—", l: "Win rate", c: C.win }].map((sx, ix) => (
          <div key={sx.l} style={{ flex: 1, padding: "17px 8px", textAlign: "center", borderLeft: ix ? `1px solid ${C.lineSoft}` : "none" }}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 27, color: sx.c || C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{sx.v}</div>
            <div style={{ fontSize: 9.5, color: C.inkFaint, marginTop: 8, letterSpacing: 0.7, textTransform: "uppercase", fontWeight: 700 }}>{sx.l}</div>
          </div>
        ))}
      </div>

      {!isMine && (
        <div style={{ marginTop: 18 }}>
          {myClubApp ? (
            <div className="flex items-center justify-between" style={{ gap: 10, padding: "14px 16px", borderRadius: 12, background: "#FAFAF7", border: `1px solid ${C.line}` }}>
              <span style={{ fontSize: 13, color: C.inkSoft, minWidth: 0 }}>Request sent to {club.name}.</span>
              <button onClick={() => setApplications((p) => ({ ...p, [clubId]: (p[clubId] || []).filter((a) => !a.you) }))} className="ccs-tap"
                style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>Withdraw</button>
            </div>
          ) : (
            <button onClick={() => setApplyOpen(true)} className="ccs-tap"
              style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14.5 }}>
              Apply to {club.name}
            </button>
          )}
        </div>
      )}

      {/* ranked teams */}
      <div style={{ ...eyebrow, marginTop: 22, marginBottom: 9 }} className="flex items-center justify-between">
        <span>Teams</span>
        <span style={{ color: C.inkFaint, fontWeight: 700 }}>{rows.length}</span>
      </div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden" }}>
        {rows.map((t, i) => {
          const mine = myTeams.includes(t.team);
          const active = t.team === activeTeam;
          const top = i === 0;
          return (
            <button key={t.team} onClick={() => onOpenTeam(t.team)} className="ccs-row ccs-tap w-full"
              style={{ background: active ? "#FAFAF7" : "#fff", border: "none", borderTop: i ? `1px solid ${C.lineSoft}` : "none",
                cursor: "pointer", textAlign: "left", display: "block", padding: "13px 14px" }}>
              <div className="flex items-center" style={{ gap: 12 }}>
                <span style={{ width: 26, height: 26, flexShrink: 0, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                  background: top ? C.accent : C.lineSoft, color: top ? "#fff" : C.inkSoft,
                  fontFamily: F.display, fontWeight: 800, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <span className="flex items-center" style={{ gap: 7 }}>
                    {following.includes(t.team) && <Star size={13} fill={C.accent} color={C.accent} style={{ flexShrink: 0 }} />}
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.team}</span>
                    {active && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.accent, flexShrink: 0 }}>Active</span>}
                  </span>
                  <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>
                    {t.d.label} · {t.r.pos > 0 ? `${ordinal(t.r.pos)} of ${t.d.teams.length}` : "—"} · {t.r.W}W {t.r.D}D {t.r.L}L
                  </span>
                  <span className="flex" style={{ gap: 3, marginTop: 7 }}>{t.form.map((r, j) => <FormPill key={j} r={r} />)}</span>
                </span>
                <span style={{ flexShrink: 0, textAlign: "right" }}>
                  <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 17, color: C.ink, fontVariantNumeric: "tabular-nums", display: "block", lineHeight: 1 }}>{t.r.Pts}</span>
                  <span style={{ fontSize: 9, color: C.inkFaint, letterSpacing: 0.5, textTransform: "uppercase", fontWeight: 700 }}>pts</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {isMine && clubApps.length > 0 && (
        <>
          <div style={{ ...eyebrow, marginTop: 24, marginBottom: 2 }} className="flex items-center justify-between">
            <span>Club applications</span>
            <span style={{ color: C.info, fontWeight: 700 }}>{clubApps.length}</span>
          </div>
          {clubApps.map((a) => (
            <div key={a.id} className="flex items-center justify-between" style={{ gap: 10, padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <span style={{ minWidth: 0 }}>
                <span className="flex items-center" style={{ gap: 7 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>{a.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: C.inkFaint }}>{a.pos}</span>
                  {a.you && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.accent }}>You</span>}
                </span>
                {a.note && <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{a.note}</span>}
                <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>Prefers: {a.pref || "Any team"}</span>
                {a.contact && <a href={(a.ctype === "phone" ? "tel:" : "mailto:") + a.contact} className="ccs-tap"
                  style={{ fontSize: 12, color: C.info, textDecoration: "none", fontWeight: 600, display: "block", marginTop: 3 }}>{a.contact}</a>}
              </span>
              <span className="flex items-center" style={{ gap: 6, flexShrink: 0 }}>
                <button onClick={() => declineClubApp(a)} className="ccs-tap" style={{ padding: "6px 11px", borderRadius: 8, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: `1px solid ${C.line}`, background: "transparent", color: C.inkSoft }}>Decline</button>
                <button onClick={() => acceptClubApp(a)} className="ccs-tap flex items-center" style={{ gap: 4, padding: "6px 11px", borderRadius: 8, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: "none", background: C.win, color: "#fff" }}><Check size={12} color="#fff" />Accept</button>
              </span>
            </div>
          ))}
        </>
      )}

      {/* edit sheet (club managers) */}
      {edit && (
        <div onClick={() => setEdit(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto",
              transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 14 }}>Edit club</div>
            <div className="flex items-center" style={{ gap: 15, marginBottom: 18 }}>
              <Crest size={62} />
              <label className="ccs-tap" style={{ cursor: "pointer", color: C.info, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>
                {club.crest ? "Change crest" : "Upload crest"}
                <input type="file" accept="image/*" onChange={onCrest} style={{ display: "none" }} />
              </label>
              {club.crest && (
                <button onClick={() => setMeta("crest", "")} className="ccs-tap" style={{ background: "none", border: "none",
                  cursor: "pointer", color: C.accent, fontWeight: 600, fontSize: 12.5, fontFamily: F.body }}>Remove</button>
              )}
            </div>
            {[["Established (year)", "founded", "e.g. 2016", "numeric"], ["Club manager", "manager", "Full name", "text"]].map(([lbl, k, ph, mode]) => (
              <div key={k} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 5 }}>{lbl}</div>
                <input value={club[k] != null ? String(club[k]) : ""} placeholder={ph}
                  onChange={(e) => setMeta(k, k === "founded" ? e.target.value.replace(/[^0-9]/g, "").slice(0, 4) : e.target.value)}
                  className="ccs-in" onFocus={focusScroll} inputMode={mode === "numeric" ? "numeric" : "text"}
                  autoCapitalize={k === "manager" ? "words" : "off"} autoCorrect="off" enterKeyHint="done"
                  style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11,
                    border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
              </div>
            ))}
            <button onClick={() => setEdit(false)} className="ccs-tap"
              style={{ marginTop: 8, width: "100%", padding: "13px 0", borderRadius: 12, cursor: "pointer",
                background: C.ink, border: "none", color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14 }}>
              Done
            </button>
          </div>
        </div>
      )}
      {applyOpen && (
        <ApplySheet title={`Apply to ${club.name}`} sub="The club gets your request with your contact details." teams={teamsRaw.map((t) => t.team)}
          onClose={() => setApplyOpen(false)} onSubmit={submitClubApp} />
      )}
    </div>
  );
}

function TeamView({ teamName, fixturesByDiv, onOpen, onBack, isMine, activeTeam, goToWho, toggleMyTeam, onOpenClub, teamRoles, setTeamRoles, clubOwnerIds = [], claims = [], submitClaim, withdrawClaim, teamChat, setTeamChat, extraPlayers = {}, setExtraPlayers, playerFlags = {}, setPlayerFlags, teamPay = {}, setTeamPay, onPlayer, applications = {}, setApplications, freeAgent = { active: false }, profile = {}, following = [], toggleFollow }) {
  const kbInset = useKeyboardInset();
  const div = DIVISIONS.find((d) => d.teams.includes(teamName)) || DIVISIONS[0];
  const fixtures = fixturesByDiv[div.id];
  const standings = useMemo(() => standingsFor(div, fixtures), [div, fixtures]);
  const row = standings.find((r) => r.team === teamName) || { pos: 0, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, Pts: 0 };
  const form = teamForm(teamName, fixtures);
  const matches = fixtures.filter((f) => f.home === teamName || f.away === teamName);
  const results = matches.filter((f) => f.played).sort((a, b) => b.round - a.round);
  const upcoming = matches.filter((f) => !f.played).sort((a, b) => a.round - b.round);
  const roles = (teamRoles && teamRoles[teamName]) || { managers: [], captains: [] };
  const squad = rosterFor(teamName, div.min + 5, (extraPlayers && extraPlayers[teamName]) || []);
  const mgrs = roles.managers || [];
  const caps = roles.captains || [];
  const [staffAdd, setStaffAdd] = useState(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimContact, setClaimContact] = useState("");
  const addStaff = (key, name) => setTeamRoles((p) => { const cur = p[teamName] || { managers: [], captains: [] }; const list = cur[key] || []; return list.includes(name) ? p : { ...p, [teamName]: { ...cur, [key]: [...list, name] } }; });
  const removeStaff = (key, name) => setTeamRoles((p) => { const cur = p[teamName] || { managers: [], captains: [] }; return { ...p, [teamName]: { ...cur, [key]: (cur[key] || []).filter((x) => x !== name) } }; });
  const showStaff = true;
  const canManage = [...mgrs, ...caps].includes("You");
  const isManager = mgrs.includes("You");
  const canStaff = isManager || (clubOwnerIds || []).includes(clubIdOf(teamName));
  const unclaimed = mgrs.length === 0;
  const myClaim = (claims || []).find((c) => c.kind === "team" && c.target === teamName && c.you);
  const sendClaim = () => { submitClaim && submitClaim({ kind: "team", target: teamName, role: "manager", contact: claimContact.trim() || undefined }); setClaimContact(""); setClaimOpen(false); };
  const isFollowing = following.includes(teamName);
  const chat = (teamChat && teamChat[teamName]) || "";
  const meta = chatMeta(chat) || { app: "Group chat" };
  const [chatEdit, setChatEdit] = useState(false);
  const [draft, setDraft] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newContact, setNewContact] = useState("");
  const [contactMode, setContactMode] = useState("email");
  const [applyOpen, setApplyOpen] = useState(false);
  const club = clubOf(teamName);
  const siblingCount = clubTeams(club.id).length;
  const clubInitials = (club.name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
  const clubCrestColor = [C.win, C.info, C.accent, C.draw, C.ink2][hashStr(club.name) % 5];
  const flagOf = (pid) => (playerFlags && playerFlags[`${teamName}:${pid}`]) || {};
  const togglePaid = (pid) => setPlayerFlags((p) => { const k = `${teamName}:${pid}`; const cur = p[k] || {}; return { ...p, [k]: { ...cur, paid: !cur.paid } }; });
  const togglePassive = (pid) => setPlayerFlags((p) => { const k = `${teamName}:${pid}`; const cur = p[k] || {}; return { ...p, [k]: { ...cur, passive: !cur.passive } }; });
  const pay = (teamPay && teamPay[teamName]) || {};
  const payProv = payMeta(pay.link) || { app: "Payment" };
  const fee = Number(pay.fee) || 0;
  const orderedSquad = [...squad].sort((a, b) => (flagOf(a.id).passive ? 1 : 0) - (flagOf(b.id).passive ? 1 : 0));
  const activeSquad = squad.filter((p) => !flagOf(p.id).passive);
  const paidCount = activeSquad.filter((p) => flagOf(p.id).paid).length;
  const myPaid = !!flagOf("you").paid;
  const [payEdit, setPayEdit] = useState(false);
  const [payLinkDraft, setPayLinkDraft] = useState("");
  const [feeDraft, setFeeDraft] = useState("");

  const eyebrow = { fontSize: 10.5, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 600 };
  const sectionHead = { ...eyebrow, paddingBottom: 8, borderBottom: `1px solid ${C.line}`, marginTop: 24, marginBottom: 2 };

  const apps = (applications[teamName] || []);
  const myApp = apps.find((a) => a.you);
  const pendingApps = apps.filter((a) => a.status !== "declined");
  const onTeamNames = new Set(squad.map((p) => p.name));
  const freeAgentsForTeam = FREE_AGENTS.filter((n) => !onTeamNames.has(n)).slice(0, 5);
  const submitJoin = (d) => { setApplications && setApplications((p) => ({ ...p, [teamName]: [...(p[teamName] || []),
    { id: "you-" + Date.now(), name: (profile && profile.name) || "You", pos: (profile && profile.pos) || "MID", contact: d.contact, ctype: d.ctype, note: d.note || "Asked to join", you: true, status: "pending" }] })); setApplyOpen(false); };
  const withdrawJoin = () => setApplications && setApplications((p) => ({ ...p, [teamName]: (p[teamName] || []).filter((a) => !a.you) }));
  const acceptApp = (a) => {
    setExtraPlayers && setExtraPlayers((p) => ({ ...p, [teamName]: [...(p[teamName] || []), { name: a.name, contact: "", type: "", via: "application" }] }));
    setApplications && setApplications((p) => ({ ...p, [teamName]: (p[teamName] || []).filter((x) => x.id !== a.id) }));
  };
  const declineApp = (a) => setApplications && setApplications((p) => ({ ...p, [teamName]: (p[teamName] || []).filter((x) => x.id !== a.id) }));
  const inviteFreeAgent = (name) => setExtraPlayers && setExtraPlayers((p) => ({ ...p, [teamName]: [...(p[teamName] || []), { name, contact: "", type: "", via: "invite" }] }));

  const Stat = ({ value, label }) => (
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 26, lineHeight: 1, color: C.ink,
        fontVariantNumeric: "tabular-nums" }}>{value}</div>
      <div style={{ fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", color: C.inkFaint,
        fontWeight: 600, marginTop: 5 }}>{label}</div>
    </div>
  );

  const Match = ({ f }) => {
    const home = f.home === teamName;
    const opp = home ? f.away : f.home;
    const gf = home ? f.homeScore : f.awayScore;
    const ga = home ? f.awayScore : f.homeScore;
    const res = f.played ? (gf > ga ? "W" : gf < ga ? "L" : "D") : null;
    return (
      <button onClick={() => onOpen(f.id)} className="ccs-row ccs-tap w-full"
        style={{ background: "none", border: "none", borderBottom: `1px solid ${C.lineSoft}`,
          cursor: "pointer", textAlign: "left", display: "block", padding: "12px 4px" }}>
        <div className="flex items-center justify-between" style={{ gap: 10 }}>
          <span style={{ minWidth: 0 }}>
            <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15, color: C.ink }}>
              <span style={{ color: C.inkFaint, fontWeight: 500 }}>{home ? "vs " : "at "}</span>{opp}
            </span>
            <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>
              MW{f.round} · {fmtDate(f.date)}{f.played ? "" : ` · ${f.time}`}
            </span>
          </span>
          <span className="flex items-center" style={{ gap: 8, flexShrink: 0 }}>
            {f.played ? (
              <>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink,
                  fontVariantNumeric: "tabular-nums" }}>{gf}–{ga}</span>
                <FormPill r={res} />
              </>
            ) : (
              <span style={{ fontSize: 12.5, color: C.inkSoft, fontWeight: 600 }}>{home ? "Home" : "Away"}</span>
            )}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="ccs-up">
      {onBack && (
      <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none",
        border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back
      </button>)}

      {/* header */}
      <div className="flex items-start justify-between" style={{ gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={eyebrow}>{club.solo ? "Team" : "Team"}{isMine && teamName === activeTeam ? " · active" : ""}</div>
          <h2 style={{ fontFamily: F.display, fontWeight: 700, fontSize: 27, letterSpacing: 0,
            margin: "5px 0 0", lineHeight: 1.05 }}>{teamName}</h2>
          <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 4 }}>
            {row.pos > 0 ? `${ordinal(row.pos)} of ${div.teams.length}` : "—"} · {div.label}
          </div>
        </div>
        <button onClick={() => toggleFollow && toggleFollow(teamName)} className="ccs-tap flex items-center" style={{ gap: 6, flexShrink: 0,
          padding: "7px 12px", borderRadius: 9, cursor: "pointer",
          border: `1px solid ${isFollowing ? C.accent : C.line}`, background: isFollowing ? "#FEF2F0" : "transparent" }}
          title={isFollowing ? "You follow this team" : "Follow this team"}>
          <Star size={15} fill={isFollowing ? C.accent : "none"} color={isFollowing ? C.accent : C.inkFaint} />
          <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 12.5, color: isFollowing ? C.accent : C.inkSoft, whiteSpace: "nowrap" }}>
            {isFollowing ? "Following" : "Follow"}
          </span>
        </button>
      </div>

      <button onClick={() => onOpenClub(club.id)} className="ccs-tap ccs-clubcard flex items-center"
        style={{ width: "100%", marginTop: 14, padding: "11px 12px", borderRadius: 16, cursor: "pointer",
          background: "#fff", border: `1px solid ${C.line}`, textAlign: "left", gap: 13 }}>
        {club.crest
          ? <img src={club.crest} alt="" style={{ width: 44, height: 44, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
          : <span style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: clubCrestColor, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.22)" }}>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 16, color: "#fff", letterSpacing: -0.5 }}>{clubInitials}</span>
            </span>}
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 9.5, letterSpacing: 1.7, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, display: "block" }}>
            {club.solo ? "Club home" : `${withinClubLabel(teamName)}${club.example ? " · example" : ""}`}
          </span>
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 16.5, color: C.ink, display: "block", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {club.solo ? "See club home" : club.name}
          </span>
          <span style={{ fontSize: 11, color: C.inkFaint, display: "block", marginTop: 1 }}>
            {club.solo ? "Profile, history & teams" : `${siblingCount} ${siblingCount === 1 ? "team" : "teams"}`}
          </span>
        </span>
        <span className="ccs-clubarrow" style={{ width: 30, height: 30, borderRadius: 999, flexShrink: 0, border: `1px solid ${C.line}`,
          display: "flex", alignItems: "center", justifyContent: "center", transition: "background .16s ease, border-color .16s ease" }}>
          <ChevronRight size={16} color={C.ink} />
        </span>
      </button>

      {/* stats */}
      <div className="flex" style={{ gap: 14, marginTop: 20 }}>
        <Stat value={row.pos > 0 ? ordinal(row.pos) : "—"} label="Position" />
        <Stat value={row.Pts} label="Points" />
        <Stat value={`${row.W}-${row.D}-${row.L}`} label="W-D-L" />
      </div>
      <div className="flex items-center justify-between" style={{ marginTop: 16, paddingBottom: 18, borderBottom: `1px solid ${C.line}` }}>
        <span style={{ fontSize: 13, color: C.inkSoft }}>
          {row.GF} scored · {row.GA} conceded · {row.GD > 0 ? `+${row.GD}` : row.GD} GD
        </span>
        <div className="flex" style={{ gap: 3 }}>{form.map((r, j) => <FormPill key={j} r={r} />)}</div>
      </div>

      {/* request to join (non-members) */}
      {!isMine && (
        <div style={{ marginTop: 20 }}>
          {myApp ? (
            <div className="flex items-center justify-between" style={{ gap: 10, padding: "14px 16px", borderRadius: 12, background: "#FAFAF7", border: `1px solid ${C.line}` }}>
              <span style={{ fontSize: 13, color: C.inkSoft, minWidth: 0 }}>Request sent — the manager will review it.</span>
              <button onClick={withdrawJoin} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 13, fontFamily: F.body }}>Withdraw</button>
            </div>
          ) : (
            <button onClick={() => setApplyOpen(true)} className="ccs-tap" style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14.5 }}>
              Request to join {teamName}
            </button>
          )}
          {freeAgent && freeAgent.active && (
            <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 8, textAlign: "center" }}>You're listed as a free agent — managers can also invite you directly.</div>
          )}
        </div>
      )}

      {/* recruitment (manager) */}
      {isManager && (
        <>
          <div style={sectionHead} className="flex items-center justify-between">
            <span>Applications</span>
            {pendingApps.length > 0 && <span style={{ color: C.info, fontWeight: 700 }}>{pendingApps.length}</span>}
          </div>
          {pendingApps.length === 0 ? (
            <div style={{ fontSize: 13, color: C.inkFaint, padding: "12px 4px" }}>No requests right now. Players who ask to join show up here.</div>
          ) : pendingApps.map((a) => (
            <div key={a.id} className="flex items-center justify-between" style={{ gap: 10, padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <span style={{ minWidth: 0 }}>
                <span className="flex items-center" style={{ gap: 7 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>{a.name}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: C.inkFaint }}>{a.pos}</span>
                  {a.fromFreeAgent && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.info }}>Free agent</span>}
                  {a.you && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.accent }}>You</span>}
                </span>
                {a.note && <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{a.note}</span>}
                {a.contact && <a href={(a.ctype === "phone" ? "tel:" : "mailto:") + a.contact} className="ccs-tap" style={{ fontSize: 12, color: C.info, textDecoration: "none", fontWeight: 600, display: "block", marginTop: 3 }}>{a.contact}</a>}
              </span>
              <span className="flex items-center" style={{ gap: 6, flexShrink: 0 }}>
                <button onClick={() => declineApp(a)} className="ccs-tap" style={{ padding: "6px 11px", borderRadius: 8, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: `1px solid ${C.line}`, background: "transparent", color: C.inkSoft }}>Decline</button>
                <button onClick={() => acceptApp(a)} className="ccs-tap flex items-center" style={{ gap: 4, padding: "6px 11px", borderRadius: 8, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: "none", background: C.win, color: "#fff" }}><Check size={12} color="#fff" />Accept</button>
              </span>
            </div>
          ))}

          <div style={sectionHead}>Free agents</div>
          {freeAgentsForTeam.length === 0 ? (
            <div style={{ fontSize: 13, color: C.inkFaint, padding: "12px 4px" }}>No free agents available.</div>
          ) : freeAgentsForTeam.map((n) => (
            <div key={n} className="flex items-center justify-between" style={{ padding: "11px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <span className="flex items-center" style={{ gap: 7 }}>
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14.5, color: C.ink }}>{n}</span>
                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.info }}>Free agent</span>
              </span>
              <button onClick={() => inviteFreeAgent(n)} className="ccs-tap flex items-center" style={{ gap: 4, flexShrink: 0, padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: `1px solid ${C.ink}`, background: "transparent", color: C.ink }}><Plus size={12} color={C.ink} />Invite</button>
            </div>
          ))}
        </>
      )}

      {/* team chat */}
      {isMine && (
        <>
          <div style={sectionHead}>Team chat</div>
          {chat ? (
            <div className="flex items-center justify-between" style={{ padding: "13px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <a href={chat} target="_blank" rel="noopener noreferrer" className="ccs-tap flex items-center"
                style={{ gap: 10, textDecoration: "none", minWidth: 0 }}>
                <MessageCircle size={18} color={C.ink} />
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15, color: C.ink, display: "flex", alignItems: "center", gap: 5 }}>
                    Open {meta.app} <ExternalLink size={12} color={C.inkFaint} />
                  </span>
                  <span style={{ fontSize: 11.5, color: C.inkFaint }}>The squad&apos;s conversation lives here</span>
                </span>
              </a>
              {canManage && (
                <button onClick={() => { setDraft(chat); setChatEdit(true); }} className="ccs-tap"
                  style={{ background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 600, fontSize: 13, fontFamily: F.body, flexShrink: 0 }}>
                  Change
                </button>
              )}
            </div>
          ) : canManage ? (
            <button onClick={() => { setDraft(""); setChatEdit(true); }} className="ccs-tap flex items-center"
              style={{ gap: 8, background: "none", border: "none", cursor: "pointer", padding: "13px 4px",
                color: C.accent, fontWeight: 600, fontSize: 14, fontFamily: F.body }}>
              <MessageCircle size={16} /> Link a GroupMe, WhatsApp or Telegram chat
            </button>
          ) : (
            <div style={{ padding: "13px 4px", fontSize: 13, color: C.inkFaint }}>
              No team chat linked yet — ask your manager or captain to add one.
            </div>
          )}
        </>
      )}

      {/* team staff */}
      {showStaff && (
        <>
          <div style={sectionHead}>Team staff</div>
          {[["Managers", "managers"], ["Captains", "captains"]].map(([label, key]) => (
            <div key={key} style={{ padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: 13, color: C.inkSoft, fontWeight: 600 }}>{label}</span>
                {canStaff && (
                  <button onClick={() => setStaffAdd(key)} className="ccs-tap flex items-center" style={{ gap: 4, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 12.5, fontFamily: F.body }}>
                    <Plus size={13} /> Add
                  </button>
                )}
              </div>
              <div className="flex" style={{ flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {(roles[key] || []).length === 0 ? (
                  <span style={{ fontSize: 13, color: C.inkFaint }}>None yet</span>
                ) : (roles[key] || []).map((n) => (
                  <span key={n} className="flex items-center" style={{ gap: 6, background: "#FAFAF7", border: `1px solid ${C.line}`, borderRadius: 9, padding: "6px 10px" }}>
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: n === "You" ? C.accent : C.ink }}>{n}</span>
                    {canStaff && <button onClick={() => removeStaff(key, n)} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.inkFaint, padding: 0, display: "flex" }} aria-label="Remove"><X size={13} /></button>}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {canStaff && <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 8 }}>Managers can appoint other managers and add captains — several of each is fine.</div>}

          {unclaimed && !canStaff && (myClaim ? (
            <div className="flex items-center justify-between" style={{ gap: 10, marginTop: 12, padding: "12px 14px", borderRadius: 12, background: "#FFFBEB", border: "1px solid #FDE68A" }}>
              <span style={{ fontSize: 12.5, color: C.draw, fontWeight: 600 }}>Claim sent — the association will review it.</span>
              <button onClick={() => withdrawClaim && withdrawClaim(myClaim.id)} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 700, fontSize: 12.5, fontFamily: F.body }}>Withdraw</button>
            </div>
          ) : (
            <button onClick={() => setClaimOpen(true)} className="ccs-tap" style={{ marginTop: 12, width: "100%", padding: "13px", borderRadius: 12, border: `1px solid ${C.ink}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5 }}>
              Are you the team manager? Claim this team
            </button>
          ))}
        </>
      )}

      {/* payments — link & status for members, tracker & setup for the manager */}
      {isMine && (
        <>
          <div style={sectionHead} className="flex items-center justify-between">
            <span>Payments</span>
            {isManager && (
              <button onClick={() => { setPayLinkDraft(pay.link || ""); setFeeDraft(pay.fee ? String(pay.fee) : ""); setPayEdit(true); }}
                className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.info, fontWeight: 700, fontSize: 12.5, fontFamily: F.body }}>
                {pay.link ? "Edit" : "Set up"}
              </button>
            )}
          </div>
          {pay.link ? (
            <a href={pay.link} target="_blank" rel="noopener noreferrer" className="ccs-tap flex items-center"
              style={{ gap: 10, padding: "13px 4px", borderBottom: `1px solid ${C.lineSoft}`, textDecoration: "none" }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: C.win, flexShrink: 0 }} />
              <span style={{ minWidth: 0 }}>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14.5, color: C.ink, display: "flex", alignItems: "center", gap: 5 }}>
                  Pay your fee · {payProv.app} <ExternalLink size={12} color={C.inkFaint} />
                </span>
                <span style={{ fontSize: 11.5, color: C.inkFaint }}>{fee ? `$${fee} per player` : "Tap to pay"}</span>
              </span>
            </a>
          ) : isManager ? (
            <button onClick={() => { setPayLinkDraft(""); setFeeDraft(""); setPayEdit(true); }} className="ccs-tap flex items-center"
              style={{ gap: 8, background: "none", border: "none", cursor: "pointer", padding: "13px 4px", color: C.info, fontWeight: 700, fontSize: 13.5, fontFamily: F.body }}>
              <Plus size={16} /> Add a Venmo, Cash App or PayPal link
            </button>
          ) : (
            <div style={{ padding: "13px 4px", fontSize: 13, color: C.inkFaint }}>No payment link yet.</div>
          )}
          <div className="flex items-center justify-between" style={{ padding: "12px 4px", borderBottom: isManager ? `1px solid ${C.lineSoft}` : "none" }}>
            <span style={{ fontSize: 13, color: C.inkSoft }}>Your status</span>
            <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: myPaid ? C.win : C.inkFaint }}>
              {myPaid ? "Paid" : "Not paid yet"}
            </span>
          </div>
          {isManager && (
            <div className="flex items-center justify-between" style={{ padding: "12px 4px" }}>
              <span style={{ fontSize: 13, color: C.inkSoft }}>Collected</span>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.ink }}>
                {paidCount} of {activeSquad.length} paid{fee ? ` · $${paidCount * fee} of $${activeSquad.length * fee}` : ""}
              </span>
            </div>
          )}
        </>
      )}

      {/* squad / roster — view for all, manage gated to the manager */}
      <div style={sectionHead} className="flex items-center justify-between">
        <span>Squad</span>
        <span style={{ color: C.inkFaint, fontWeight: 500 }}>{squad.length}</span>
      </div>
      {(isManager ? orderedSquad : squad).map((p) => {
        const isCap = (roles.captains || []).includes(p.name);
        const isMgr = (roles.managers || []).includes(p.name);
        const fl = flagOf(p.id);
        const nameEl = (
          <span style={{ fontFamily: F.display, fontWeight: p.you ? 700 : 500, fontSize: 14.5,
            color: p.you ? C.accent : C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
        );
        if (!isManager) {
          return (
            <button key={p.id} onClick={() => onPlayer && onPlayer(p, teamName)} className="ccs-row ccs-tap w-full flex items-center justify-between"
              style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: "11px 4px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <span className="flex items-center" style={{ gap: 8, minWidth: 0 }}>
                {p.you && <span style={{ width: 3, height: 15, background: C.accent, borderRadius: 2, flexShrink: 0 }} />}
                {nameEl}
                {isCap && <RoleBadge kind="C" />}
                {isMgr && <RoleBadge kind="M" />}
                {p.invited && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.info }}>Invited</span>}
              </span>
              <span style={{ fontSize: 10.5, color: C.inkFaint, letterSpacing: 1, fontWeight: 600 }}>{p.pos}</span>
            </button>
          );
        }
        return (
          <div key={p.id} className="flex items-center justify-between"
            style={{ padding: "10px 4px", borderBottom: `1px solid ${C.lineSoft}`, gap: 8, opacity: fl.passive ? 0.5 : 1 }}>
            <button onClick={() => onPlayer && onPlayer(p, teamName)} className="ccs-tap flex items-center"
              style={{ gap: 7, minWidth: 0, flex: 1, background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
              {p.you && <span style={{ width: 3, height: 15, background: C.accent, borderRadius: 2, flexShrink: 0 }} />}
              {nameEl}
              {isCap && <RoleBadge kind="C" />}
              {isMgr && <RoleBadge kind="M" />}
              {p.invited && <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.info, flexShrink: 0 }}>Invited</span>}
            </button>
            <span className="flex items-center" style={{ gap: 6, flexShrink: 0 }}>
              <button onClick={() => togglePassive(p.id)} className="ccs-tap"
                style={{ padding: "4px 9px", borderRadius: 7, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 11,
                  border: `1px solid ${fl.passive ? C.cut : C.line}`, background: fl.passive ? C.lineSoft : "transparent",
                  color: fl.passive ? C.inkSoft : C.inkFaint }}>
                {fl.passive ? "Passive" : "Active"}
              </button>
              <button onClick={() => togglePaid(p.id)} className="ccs-tap flex items-center"
                style={{ gap: 4, padding: "4px 9px", borderRadius: 7, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 11,
                  border: `1px solid ${fl.paid ? C.win : C.cut}`, background: fl.paid ? C.win : "transparent",
                  color: fl.paid ? "#fff" : C.inkSoft }}>
                {fl.paid && <Check size={11} color="#fff" />}{fl.paid ? "Paid" : "Unpaid"}
              </button>
            </span>
          </div>
        );
      })}
      {isManager && (
        <button onClick={() => setAddOpen(true)} className="ccs-tap flex items-center"
          style={{ gap: 8, background: "none", border: "none", cursor: "pointer", padding: "13px 4px",
            color: C.info, fontWeight: 700, fontSize: 13.5, fontFamily: F.body }}>
          <Plus size={16} /> Invite player
        </button>
      )}

      {/* upcoming */}
      {upcoming.length > 0 && (
        <>
          <div style={sectionHead}>Upcoming</div>
          {upcoming.map((f) => <Match key={f.id} f={f} />)}
        </>
      )}

      {/* results */}
      {results.length > 0 && (
        <>
          <div style={sectionHead}>Results</div>
          {results.map((f) => <Match key={f.id} f={f} />)}
        </>
      )}

      {isMine && (
        <button onClick={goToWho} className="ccs-tap" style={{ marginTop: 22, background: "none", border: "none",
          cursor: "pointer", padding: 0, fontSize: 13, color: C.accent, fontFamily: F.body, fontWeight: 600 }}>
          Squad & who&apos;s in for the next match →
        </button>
      )}

      {chatEdit && (
        <div onClick={() => setChatEdit(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Team chat link</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>
              Paste the invite link from GroupMe, WhatsApp, Telegram, Signal or Discord. New players can use it to join.
            </div>
            <input value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="https://groupme.com/join_group/..."
              className="ccs-in" onFocus={focusScroll} type="url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" autoFocus enterKeyHint="done"
              onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { setTeamChat((p) => ({ ...p, [teamName]: draft.trim() })); setChatEdit(false); } }}
              style={{ width: "100%", boxSizing: "border-box", padding: "13px 14px", borderRadius: 12,
                border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
            {draft.trim() && (
              <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 8 }}>Detected: {chatMeta(draft).app}</div>
            )}
            <div className="flex" style={{ gap: 8, marginTop: 16 }}>
              <button onClick={() => setChatEdit(false)} className="ccs-tap"
                style={{ flex: 1, padding: "13px 0", borderRadius: 12, cursor: "pointer", background: "#fff",
                  border: `1px solid ${C.line}`, color: C.inkSoft, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
                Cancel
              </button>
              <button disabled={!draft.trim()}
                onClick={() => { setTeamChat((p) => ({ ...p, [teamName]: draft.trim() })); setChatEdit(false); }}
                className="ccs-tap"
                style={{ flex: 2, padding: "13px 0", borderRadius: 12, cursor: draft.trim() ? "pointer" : "default",
                  background: draft.trim() ? C.ink : C.line, border: "none", color: "#fff",
                  fontFamily: F.body, fontWeight: 700, fontSize: 14 }}>
                Save link
              </button>
            </div>
            {chat && (
              <button onClick={() => { setTeamChat((p) => ({ ...p, [teamName]: "" })); setChatEdit(false); }}
                className="ccs-tap" style={{ marginTop: 12, width: "100%", background: "none", border: "none",
                  cursor: "pointer", color: C.accent, fontFamily: F.body, fontWeight: 600, fontSize: 13 }}>
                Remove link
              </button>
            )}
          </div>
        </div>
      )}

      {payEdit && (
        <div onClick={() => setPayEdit(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Team payment</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>Members tap this to pay you their fee. Venmo, Cash App, PayPal or Zelle.</div>
            <div style={{ fontSize: 10, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 6 }}>Payment link</div>
            <input value={payLinkDraft} onChange={(e) => setPayLinkDraft(e.target.value)} placeholder="https://venmo.com/u/yourname"
              className="ccs-in" onFocus={focusScroll} type="url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" autoFocus enterKeyHint="next"
              style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11,
                border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
            {payLinkDraft.trim() && (
              <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 7 }}>Detected: {payMeta(payLinkDraft).app}</div>
            )}
            <div style={{ fontSize: 10, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, margin: "16px 0 6px" }}>Fee per player ($) — optional</div>
            <input value={feeDraft} onChange={(e) => setFeeDraft(e.target.value.replace(/[^0-9.]/g, ""))} inputMode="decimal" placeholder="e.g. 75"
              className="ccs-in" onFocus={focusScroll} enterKeyHint="done"
              style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11,
                border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
            <div className="flex" style={{ gap: 8, marginTop: 16 }}>
              <button onClick={() => setPayEdit(false)} className="ccs-tap"
                style={{ flex: 1, padding: "13px 0", borderRadius: 12, cursor: "pointer", background: "#fff",
                  border: `1px solid ${C.line}`, color: C.inkSoft, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
                Cancel
              </button>
              <button onClick={() => { setTeamPay((p) => ({ ...p, [teamName]: { link: payLinkDraft.trim(), fee: Number(feeDraft) || 0 } })); setPayEdit(false); }}
                className="ccs-tap"
                style={{ flex: 2, padding: "13px 0", borderRadius: 12, cursor: "pointer", background: C.ink, border: "none",
                  color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 14 }}>
                Save
              </button>
            </div>
            {pay.link && (
              <button onClick={() => { setTeamPay((p) => ({ ...p, [teamName]: { link: "", fee: 0 } })); setPayEdit(false); }}
                className="ccs-tap" style={{ marginTop: 12, width: "100%", background: "none", border: "none",
                  cursor: "pointer", color: C.accent, fontFamily: F.body, fontWeight: 600, fontSize: 13 }}>
                Remove payment link
              </button>
            )}
          </div>
        </div>
      )}

      {addOpen && (
        <div onClick={() => setAddOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff",
              borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px",
              boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(84vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Invite player</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>They get an invite to join the app by email or text, and appear in the squad as Invited until they accept.</div>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Player name"
              className="ccs-in" onFocus={focusScroll} autoCapitalize="words" autoCorrect="off" autoComplete="off" autoFocus enterKeyHint="next"
              style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11, marginBottom: 8,
                border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
            <div className="flex" style={{ gap: 6, marginBottom: 8 }}>
              {["email", "phone"].map((m) => {
                const on = contactMode === m;
                return (
                  <button key={m} onClick={() => setContactMode(m)} className="ccs-seg"
                    style={{ flex: 1, padding: "9px 0", borderRadius: 9, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 13,
                      textTransform: "capitalize", border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>
                    {m}
                  </button>
                );
              })}
            </div>
            <input value={newContact} onChange={(e) => setNewContact(e.target.value)}
              placeholder={contactMode === "phone" ? "(504) 555-0142" : "name@email.com"}
              className="ccs-in" onFocus={focusScroll} type={contactMode === "phone" ? "tel" : "email"} inputMode={contactMode === "phone" ? "tel" : "email"}
              autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" enterKeyHint="done"
              style={{ width: "100%", boxSizing: "border-box", padding: "12px 14px", borderRadius: 11,
                border: `1px solid ${C.line}`, fontSize: 16, fontFamily: F.body, outline: "none", color: C.ink }} />
            <div style={{ fontSize: 11.5, color: newContact.trim() && !contactKind(newContact) ? C.accent : C.inkFaint, marginTop: 7, minHeight: 16 }}>
              {!newContact.trim() ? "Required — so we can send the invite."
                : contactKind(newContact) === "email" ? "Will invite by email."
                : contactKind(newContact) === "phone" ? "Will invite by text."
                : "Enter a valid email or phone number."}
            </div>
            {(() => {
              const ok = !!newName.trim() && !!contactKind(newContact);
              const send = () => { const k = contactKind(newContact); if (!newName.trim() || !k) return;
                setExtraPlayers((p) => ({ ...p, [teamName]: [...(p[teamName] || []), { name: newName.trim(), contact: newContact.trim(), type: k }] }));
                setNewName(""); setNewContact(""); };
              return (
                <button disabled={!ok} onClick={send} className="ccs-tap"
                  style={{ width: "100%", marginTop: 10, padding: "13px 0", borderRadius: 12, border: "none",
                    cursor: ok ? "pointer" : "default", background: ok ? C.ink : C.line, color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: F.body }}>
                  Send invite
                </button>
              );
            })()}
            {((extraPlayers && extraPlayers[teamName]) || []).length > 0 && (
              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 10, letterSpacing: 1.6, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 4 }}>Invited this session</div>
                {(extraPlayers[teamName] || []).map((x, i) => {
                  const nm = typeof x === "string" ? x : x.name;
                  const ct = typeof x === "string" ? "" : x.contact;
                  return (
                    <div key={i} className="flex items-center justify-between" style={{ padding: "10px 2px", borderBottom: `1px solid ${C.lineSoft}`, gap: 10 }}>
                      <span style={{ minWidth: 0 }}>
                        <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14.5, color: C.ink, display: "flex", alignItems: "center", gap: 6 }}>
                          {nm} <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: C.info }}>Invited</span>
                        </span>
                        {ct && <span style={{ fontSize: 11.5, color: C.inkFaint }}>{ct}</span>}
                      </span>
                      <button onClick={() => setExtraPlayers((p) => ({ ...p, [teamName]: (p[teamName] || []).filter((_, j) => j !== i) }))}
                        className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.accent, fontWeight: 600, fontSize: 12.5, fontFamily: F.body }}>
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <button onClick={() => setAddOpen(false)} className="ccs-tap"
              style={{ marginTop: 18, width: "100%", padding: "13px 0", borderRadius: 12, cursor: "pointer",
                background: "#fff", border: `1px solid ${C.line}`, color: C.inkSoft, fontFamily: F.body, fontWeight: 600, fontSize: 14 }}>
              Done
            </button>
          </div>
        </div>
      )}

      {staffAdd && (
        <div onClick={() => setStaffAdd(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(82vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Add {staffAdd === "managers" ? "a manager" : "a captain"}</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>{staffAdd === "managers" ? "Managers share full control of the team." : "A team can have several captains."}</div>
            <div className="flex" style={{ flexDirection: "column", gap: 8 }}>
              {squad.map((p) => { const on = (roles[staffAdd] || []).includes(p.name); return (
                <button key={p.id} onClick={() => { if (!on) addStaff(staffAdd, p.name); setStaffAdd(null); }} className="ccs-tap flex items-center justify-between"
                  style={{ padding: "14px 16px", borderRadius: 12, cursor: "pointer", background: on ? C.ink : "#FAFAF7", border: `1px solid ${on ? C.ink : C.line}`, textAlign: "left" }}>
                  <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 16, color: on ? "#fff" : (p.you ? C.accent : C.ink) }}>{p.name}</span>
                  {on && <Check size={16} color="#fff" />}
                </button>
              ); })}
            </div>
          </div>
        </div>
      )}

      {claimOpen && (
        <div onClick={() => setClaimOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(82vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Claim: team manager</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 16 }}>{teamName} has no manager yet. The association manager verifies and approves claims.</div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Your contact (optional)</div>
            <input value={claimContact} onChange={(e) => setClaimContact(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="Email or phone so they can verify you"
              style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
            <button onClick={sendClaim} className="ccs-tap" style={{ width: "100%", marginTop: 16, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>
              Submit claim
            </button>
          </div>
        </div>
      )}
      {applyOpen && (
        <ApplySheet title={`Request to join ${teamName}`} sub="The manager gets your request with your contact details."
          onClose={() => setApplyOpen(false)} onSubmit={submitJoin} />
      )}
    </div>
  );
}

function AssociationView({ createdLeagues = [], setCreatedLeagues, fixturesByDiv, leagueRefs, setLeagueRefs, refApps, setRefApps, gameRefs, setGameRefs, scope = "owner", leagueManagerIds = [], claims = [], approveClaim, declineClaim, deputies = [], setDeputies, rights = {}, deputyName = "", onActAsDeputy, onBackToOwner, venues = [], setVenues, gameVenues = {}, setGameVenues, onExit }) {
  const kbInset = useKeyboardInset();
  const [mode, setMode] = useState("home");
  const [detail, setDetail] = useState(null);
  const [flash, setFlash] = useState(null);
  const [depEdit, setDepEdit] = useState(null);
  const [depName, setDepName] = useState("");
  const [depContact, setDepContact] = useState("");
  const [depRights, setDepRights] = useState({});
  useEffect(() => {
    if (depEdit === "new") { setDepName(""); setDepContact(""); setDepRights({}); }
    else if (depEdit) { const dp = deputies.find((x) => x.id === depEdit); if (dp) { setDepName(dp.name); setDepContact(dp.contact || ""); setDepRights({ ...(dp.rights || {}) }); } }
  }, [depEdit]);
  const saveDeputy = () => {
    const n = depName.trim(); if (!n) return;
    if (depEdit === "new") setDeputies((p) => [...p, { id: "d" + Date.now(), name: n, contact: depContact.trim() || undefined, rights: depRights }]);
    else setDeputies((p) => p.map((x) => (x.id === depEdit ? { ...x, name: n, contact: depContact.trim() || undefined, rights: depRights } : x)));
    setDepEdit(null);
  };
  const removeDeputy = (id) => setDeputies((p) => p.filter((x) => x.id !== id));
  const canManageVenues = scope === "owner" || scope === "league" || (scope === "deputy" && !!rights.manageVenues);
  const [venueEdit, setVenueEdit] = useState(null);
  const [vName, setVName] = useState(""); const [vAddr, setVAddr] = useState(""); const [vNote, setVNote] = useState("");
  const [vLat, setVLat] = useState(""); const [vLng, setVLng] = useState("");
  useEffect(() => {
    if (venueEdit === "new") { setVName(""); setVAddr(""); setVNote(""); setVLat(""); setVLng(""); }
    else if (venueEdit) { const v = venues.find((x) => x.id === venueEdit); if (v) { setVName(v.name); setVAddr(v.address || ""); setVNote(v.note || ""); setVLat(v.lat != null ? String(v.lat) : ""); setVLng(v.lng != null ? String(v.lng) : ""); } }
  }, [venueEdit]);
  const saveVenue = () => {
    const n = vName.trim(); if (!n) return;
    const rec = { name: n, address: vAddr.trim() || undefined, note: vNote.trim() || undefined,
      lat: vLat.trim() !== "" && !isNaN(parseFloat(vLat)) ? parseFloat(vLat) : undefined,
      lng: vLng.trim() !== "" && !isNaN(parseFloat(vLng)) ? parseFloat(vLng) : undefined };
    if (venueEdit === "new") setVenues && setVenues((p) => [...p, { id: "v" + Date.now(), ...rec }]);
    else setVenues && setVenues((p) => p.map((x) => (x.id === venueEdit ? { ...x, ...rec } : x)));
    setVenueEdit(null);
  };
  const removeVenue = (id) => setVenues && setVenues((p) => p.filter((x) => x.id !== id));

  const normDiv = (d) => ({
    id: d.id, name: d.label, season: "Spring 2026", day: d.day || "Friday",
    teams: d.teams, fixtures: (fixturesByDiv[d.id] || []).map((f) => ({ round: f.round, home: f.home, away: f.away, played: f.played, homeScore: f.homeScore, awayScore: f.awayScore })),
    schedule: "double", playoffs: { on: false, qualify: 4 }, established: true, champions: d.champions, example: d.example,
  });

  if (mode === "build") {
    return (
      <LeagueBuilder onCancel={() => setMode("home")}
        onCreate={(lg) => { setCreatedLeagues((p) => [...p, lg]); setFlash(lg.id); setMode("home"); }} />
    );
  }
  if (detail) {
    return (
      <LeagueDetail league={detail} established={detail.established}
        leagueRefs={leagueRefs} setLeagueRefs={setLeagueRefs} refApps={refApps} setRefApps={setRefApps}
        gameRefs={gameRefs} setGameRefs={setGameRefs}
        canManageRefs={scope !== "deputy" || !!rights.manageReferees}
        venues={venues} gameVenues={gameVenues} setGameVenues={setGameVenues} canManageVenues={canManageVenues}
        onBack={() => setDetail(null)}
        onDelete={detail.established || (scope === "deputy" && !rights.deleteLeagues) ? null : () => { setCreatedLeagues((p) => p.filter((x) => x.id !== detail.id)); setDetail(null); }} />
    );
  }

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const whiteFaint = { fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginTop: 2 };
  const shownDivs = DIVISIONS.filter((d) => scope === "owner" || scope === "deputy" || (leagueManagerIds || []).includes(d.id));
  const shownIds = new Set([...shownDivs.map((d) => d.id), ...createdLeagues.map((l) => l.id)]);
  const allLeagues = shownDivs.length + createdLeagues.length;
  const totalTeams = shownDivs.reduce((a, d) => a + d.teams.length, 0) + createdLeagues.reduce((a, l) => a + l.teams.length, 0);
  const totalRefs = new Set(Object.entries(leagueRefs).filter(([k]) => shownIds.has(k)).flatMap(([, v]) => v)).size;
  const flashLg = flash ? createdLeagues.find((x) => x.id === flash) : null;
  const pendingApps = Object.values(refApps).reduce((a, arr) => a + arr.length, 0);

  return (
    <div className="ccs-up">
      <button onClick={scope === "deputy" ? onBackToOwner : onExit} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 6 }}>
        <ArrowLeft size={16} /> {scope === "deputy" ? "Association console" : "Back to your profile"}
      </button>

      <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#71717A", fontWeight: 700 }}>{scope === "owner" ? "Association Manager" : scope === "deputy" ? DEPUTY_LABEL : "League Manager"}</div>
        <h1 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "8px 0 0", color: "#fff", lineHeight: 1.08 }}>{scope === "owner" ? "Crescent City Soccer" : scope === "deputy" ? `Acting as ${deputyName}` : "Your leagues"}</h1>
        <div style={{ fontSize: 13, color: "#A1A1AA", marginTop: 8 }}>{scope === "owner" ? "Organizer console · New Orleans" : scope === "deputy" ? "Delegated rights from the association" : "Run the leagues you manage"}</div>
        <div className="flex" style={{ gap: 24, marginTop: 18 }}>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: "#fff" }}>{allLeagues}</div><div style={whiteFaint}>Leagues</div></div>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: "#fff" }}>{totalTeams}</div><div style={whiteFaint}>Teams</div></div>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, color: "#fff" }}>{totalRefs}</div><div style={whiteFaint}>Officials</div></div>
        </div>
      </div>

      {flashLg && (
        <button onClick={() => { setDetail({ ...flashLg, established: false }); setFlash(null); }} className="ccs-tap w-full ccs-up"
          style={{ textAlign: "left", marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 13, padding: "13px 15px", cursor: "pointer" }}>
          <span style={{ minWidth: 0 }}>
            <span className="flex items-center" style={{ gap: 6, fontFamily: F.display, fontWeight: 700, fontSize: 14, color: C.win }}><Check size={15} /> League created</span>
            <span style={{ fontSize: 12, color: C.inkSoft, display: "block", marginTop: 3 }}>{flashLg.name} is ready &mdash; assign officials &amp; review the schedule</span>
          </span>
          <ChevronRight size={17} color={C.win} style={{ flexShrink: 0 }} />
        </button>
      )}

      {pendingApps > 0 && (
        <div className="flex items-center" style={{ gap: 8, marginTop: 14, background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 12, padding: "11px 14px" }}>
          <span style={{ width: 7, height: 7, borderRadius: 9, background: C.draw, flexShrink: 0 }} />
          <span style={{ fontSize: 12.5, color: C.draw, fontWeight: 600 }}>{pendingApps} referee application{pendingApps === 1 ? "" : "s"} waiting &mdash; open a league to review.</span>
        </div>
      )}

      {(scope === "owner" || (scope === "deputy" && rights.approveClaims)) && claims.length > 0 && (
        <>
          <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>Position claims · {claims.length}</div>
          {claims.map((c) => {
            const label = c.kind === "team" ? c.target : c.kind === "club" ? ((CLUBS[c.target] || {}).name || c.target) : ((DIVISIONS.find((d) => d.id === c.target) || {}).label || c.target);
            const roleLabel = c.kind === "club" ? "club owner" : c.kind === "league" ? "league manager" : "team manager";
            return (
              <div key={c.id} style={{ border: `1px solid ${C.line}`, borderRadius: 13, padding: "13px 15px", marginBottom: 10 }}>
                <span style={{ minWidth: 0, display: "block" }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: c.you ? C.accent : C.ink }}>{c.name}</span>
                  <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>Claims {roleLabel} of {label}</span>
                  {c.contact && <a href={(/@/.test(c.contact) ? "mailto:" : "tel:") + c.contact} className="ccs-tap" style={{ fontSize: 12, color: C.info, textDecoration: "none", fontWeight: 600, display: "block", marginTop: 3 }}>{c.contact}</a>}
                </span>
                <div className="flex" style={{ gap: 8, marginTop: 11 }}>
                  <button onClick={() => approveClaim(c)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", background: C.win, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Approve</button>
                  <button onClick={() => declineClaim(c)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${C.line}`, cursor: "pointer", background: "none", color: C.inkSoft, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Decline</button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {(scope === "owner" || (scope === "deputy" && rights.createLeagues)) && (
        <button onClick={() => setMode("build")} className="ccs-tap"
          style={{ marginTop: 16, width: "100%", padding: "15px", borderRadius: 13, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Plus size={18} /> Create a league
        </button>
      )}

      {canManageVenues && (
        <>
          <div style={{ ...eyebrow, marginTop: 24, marginBottom: 4 }}>Venues &amp; fields</div>
          <div style={{ fontSize: 11.5, color: C.inkFaint, marginBottom: 12 }}>Places games are played. Anyone can get directions; you set them up here.</div>
          {venues.length === 0 && <div style={{ fontSize: 13, color: C.inkFaint, padding: "4px 0 12px" }}>No venues yet.</div>}
          {venues.map((v) => (
            <div key={v.id} style={{ border: `1px solid ${C.line}`, borderRadius: 13, padding: "13px 15px", marginBottom: 10 }}>
              <div className="flex items-start justify-between" style={{ gap: 10 }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>{v.name}</span>
                  {v.address && <span style={{ fontSize: 12, color: C.inkFaint, display: "block", marginTop: 2 }}>{v.address}</span>}
                  {v.note && <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{v.note}</span>}
                </span>
                <button onClick={() => removeVenue(v.id)} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.inkFaint, padding: 6, display: "flex" }} aria-label="Remove"><X size={16} /></button>
              </div>
              <div className="flex" style={{ gap: 8, marginTop: 11 }}>
                <a href={mapsDir(v)} target="_blank" rel="noopener noreferrer" className="ccs-tap flex items-center justify-center" style={{ flex: 1, gap: 6, padding: "9px", borderRadius: 10, border: `1px solid ${C.line}`, background: "none", color: C.ink, textDecoration: "none", fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Directions <ExternalLink size={13} color={C.ink} /></a>
                <button onClick={() => setVenueEdit(v.id)} className="ccs-tap" style={{ flex: 1, padding: "9px", borderRadius: 10, border: `1px solid ${C.line}`, cursor: "pointer", background: "none", color: C.inkSoft, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Edit</button>
              </div>
            </div>
          ))}
          <button onClick={() => setVenueEdit("new")} className="ccs-tap" style={{ marginTop: 4, width: "100%", padding: "13px", borderRadius: 12, border: `1px dashed ${C.cut}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
            <Plus size={16} /> Add a place
          </button>
        </>
      )}

      {venueEdit && (
        <div onClick={() => setVenueEdit(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(88vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{venueEdit === "new" ? "Add a place" : "Edit venue"}</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 16 }}>Name and address are enough for directions. Coordinates are optional and sharpen the pin.</div>
            {[["Name", vName, setVName, "e.g. Pan American Stadium"], ["Address", vAddr, setVAddr, "Street, city, state ZIP"], ["Field / parking note", vNote, setVNote, "e.g. Field 3 \u00b7 lot off Marconi"]].map(([lab, val, setter, ph]) => (
              <div key={lab} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 7 }}>{lab}</div>
                <input value={val} onChange={(e) => setter(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder={ph}
                  style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
              </div>
            ))}
            <div className="flex" style={{ gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 7 }}>Latitude</div>
                <input value={vLat} onChange={(e) => setVLat(e.target.value)} onFocus={focusScroll} className="ccs-in" inputMode="decimal" placeholder="29.99"
                  style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 7 }}>Longitude</div>
                <input value={vLng} onChange={(e) => setVLng(e.target.value)} onFocus={focusScroll} className="ccs-in" inputMode="decimal" placeholder="-90.07"
                  style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
              </div>
            </div>
            <button onClick={saveVenue} className="ccs-tap" style={{ width: "100%", marginTop: 16, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>
              {venueEdit === "new" ? "Add place" : "Save changes"}
            </button>
          </div>
        </div>
      )}

      {scope === "owner" && (
        <>
          <div style={{ ...eyebrow, marginTop: 24, marginBottom: 4 }}>Deputies</div>
          <div style={{ fontSize: 11.5, color: C.inkFaint, marginBottom: 12 }}>People you trust with specific association rights. You stay the owner.</div>
          {deputies.length === 0 && <div style={{ fontSize: 13, color: C.inkFaint, padding: "4px 0 12px" }}>No deputies yet.</div>}
          {deputies.map((dp) => {
            const granted = ASSOC_RIGHTS.filter((r) => dp.rights && dp.rights[r.key]);
            return (
              <div key={dp.id} style={{ border: `1px solid ${C.line}`, borderRadius: 14, padding: "14px 15px", marginBottom: 10 }}>
                <div className="flex items-start justify-between" style={{ gap: 10 }}>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink }}>{dp.name}</span>
                    {dp.contact && <a href={(/@/.test(dp.contact) ? "mailto:" : "tel:") + dp.contact} className="ccs-tap" style={{ fontSize: 12, color: C.info, textDecoration: "none", fontWeight: 600, display: "block", marginTop: 2 }}>{dp.contact}</a>}
                  </span>
                  <button onClick={() => removeDeputy(dp.id)} className="ccs-tap" style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: C.inkFaint, padding: 6, display: "flex" }} aria-label="Remove"><X size={16} /></button>
                </div>
                <div className="flex" style={{ gap: 6, flexWrap: "wrap", marginTop: 11 }}>
                  {granted.length ? granted.map((r) => (
                    <span key={r.key} style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color: C.inkSoft, padding: "5px 9px", borderRadius: 7, background: C.lineSoft }}>{r.label}</span>
                  )) : <span style={{ fontSize: 12, color: C.inkFaint }}>No rights yet</span>}
                </div>
                <div className="flex" style={{ gap: 8, marginTop: 12 }}>
                  <button onClick={() => onActAsDeputy && onActAsDeputy(dp)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Open console as</button>
                  <button onClick={() => setDepEdit(dp.id)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${C.line}`, cursor: "pointer", background: "none", color: C.inkSoft, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Edit rights</button>
                </div>
              </div>
            );
          })}
          <button onClick={() => setDepEdit("new")} className="ccs-tap" style={{ marginTop: 4, width: "100%", padding: "13px", borderRadius: 12, border: `1px dashed ${C.cut}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
            <Plus size={16} /> Appoint a {DEPUTY_LABEL.toLowerCase()}
          </button>
        </>
      )}

      {depEdit && (
        <div onClick={() => setDepEdit(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(88vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{depEdit === "new" ? `Appoint a ${DEPUTY_LABEL.toLowerCase()}` : "Edit deputy"}</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 16 }}>Grant only the rights you want them to have. You can change these anytime.</div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Name</div>
            <input value={depName} onChange={(e) => setDepName(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="Full name"
              style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none", marginBottom: 14 }} />
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Contact (optional)</div>
            <input value={depContact} onChange={(e) => setDepContact(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="Email or phone"
              style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none", marginBottom: 18 }} />
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Rights</div>
            {ASSOC_RIGHTS.map((r) => {
              const on = !!depRights[r.key];
              return (
                <button key={r.key} onClick={() => setDepRights((p) => ({ ...p, [r.key]: !p[r.key] }))} className="ccs-tap flex items-center justify-between w-full" style={{ textAlign: "left", padding: "13px 14px", borderRadius: 12, marginBottom: 8, cursor: "pointer", border: `1px solid ${on ? C.ink : C.line}`, background: on ? "#FAFAF7" : "#fff" }}>
                  <span style={{ minWidth: 0, paddingRight: 10 }}>
                    <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14.5, color: C.ink }}>{r.label}</span>
                    <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{r.desc}</span>
                  </span>
                  <span style={{ flexShrink: 0, width: 22, height: 22, borderRadius: 6, border: `1.5px solid ${on ? C.ink : C.cut}`, background: on ? C.ink : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {on && <Check size={14} color="#fff" />}
                  </span>
                </button>
              );
            })}
            <button onClick={saveDeputy} className="ccs-tap" style={{ width: "100%", marginTop: 10, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer", background: C.ink, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>
              {depEdit === "new" ? "Appoint deputy" : "Save changes"}
            </button>
          </div>
        </div>
      )}

      {createdLeagues.length > 0 && (
        <>
          <div style={{ ...eyebrow, marginTop: 26, marginBottom: 10 }}>Leagues you've created</div>
          {createdLeagues.map((lg) => {
            const mw = lg.fixtures.reduce((m, f) => Math.max(m, f.round), 0);
            const nrefs = (leagueRefs[lg.id] || []).length;
            return (
              <button key={lg.id} onClick={() => setDetail({ ...lg, established: false })} className="ccs-row ccs-tap w-full"
                style={{ background: "none", border: `1px solid ${C.line}`, borderRadius: 13, cursor: "pointer", textAlign: "left", display: "block", padding: "14px 15px", marginBottom: 10 }}>
                <div className="flex items-center justify-between" style={{ gap: 10 }}>
                  <span style={{ minWidth: 0 }}>
                    <span className="flex items-center" style={{ gap: 8 }}>
                      <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink }}>{lg.name}</span>
                      <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.draw, background: "#FEF3C7", borderRadius: 5, padding: "2px 6px" }}>Draft</span>
                    </span>
                    <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 4 }}>
                      {lg.teams.length} teams &middot; {mw} weeks &middot; {nrefs} official{nrefs === 1 ? "" : "s"}{lg.playoffs.on ? ` · top ${lg.playoffs.qualify} playoff` : ""}
                    </span>
                  </span>
                  <ChevronRight size={17} color={C.inkFaint} style={{ flexShrink: 0 }} />
                </div>
              </button>
            );
          })}
        </>
      )}

      <div style={{ ...eyebrow, marginTop: 26, marginBottom: 10 }}>{scope === "owner" ? "Established leagues" : "Leagues you manage"}</div>
      {shownDivs.map((d) => {
        const nrefs = (leagueRefs[d.id] || []).length;
        const napps = (refApps[d.id] || []).length;
        return (
          <button key={d.id} onClick={() => setDetail(normDiv(d))} className="ccs-row ccs-tap w-full"
            style={{ background: "none", border: `1px solid ${C.line}`, borderRadius: 13, cursor: "pointer", textAlign: "left", display: "block", padding: "14px 15px", marginBottom: 10 }}>
            <div className="flex items-center justify-between" style={{ gap: 10 }}>
              <span style={{ minWidth: 0 }}>
                <span className="flex items-center" style={{ gap: 8 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink }}>{d.label}</span>
                  <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: d.example ? C.inkFaint : C.win, background: d.example ? C.lineSoft : "#F0FDF4", borderRadius: 5, padding: "2px 6px" }}>{d.example ? "Example" : "Active"}</span>
                </span>
                <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 4 }}>
                  {d.teams.length} teams &middot; {nrefs} official{nrefs === 1 ? "" : "s"}{napps ? ` · ${napps} applied` : ""}
                </span>
              </span>
              <ChevronRight size={17} color={C.inkFaint} style={{ flexShrink: 0 }} />
            </div>
          </button>
        );
      })}

      <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 18, lineHeight: 1.5 }}>
        As association manager you assign officials to each league. Inside a league you (or its manager) assign those officials to individual games. Session-only &mdash; resets on reload.
      </div>
    </div>
  );
}

function LeagueBuilder({ onCancel, onCreate }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [season, setSeason] = useState("Fall 2026");
  const [day, setDay] = useState("Friday");
  const [count, setCount] = useState(8);
  const [teams, setTeams] = useState(() => Array.from({ length: 8 }, (_, i) => "Team " + (i + 1)));
  const [schedule, setSchedule] = useState("single");
  const [playoffsOn, setPlayoffsOn] = useState(false);
  const [qualify, setQualify] = useState(4);

  const setCnt = (n) => { setCount(n); setTeams((prev) => Array.from({ length: n }, (_, i) => prev[i] || ("Team " + (i + 1)))); if (qualify > n) setQualify(n >= 4 ? 4 : 2); };
  const setTeamName = (i, v) => setTeams((prev) => prev.map((t, k) => (k === i ? v : t)));

  const rounds = count - 1;
  const regGamesSingle = (count * (count - 1)) / 2;
  const matchweeks = schedule === "double" ? rounds * 2 : rounds;
  const regGames = schedule === "double" ? regGamesSingle * 2 : regGamesSingle;
  const qualOptions = [2, 4, 8].filter((q) => q <= count);
  const playoffGames = playoffsOn ? qualify - 1 : 0;
  const totalGames = regGames + playoffGames;
  const playoffLabel = qualify === 2 ? "Final only" : qualify === 4 ? "Semifinals & final" : qualify === 8 ? "Quarterfinals, semis & final" : (qualify + "-team bracket");

  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const label = { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 };
  const inputStyle = { width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" };
  const steps = ["Basics", "Teams", "Format", "Review"];
  const canNext = step === 1 ? name.trim().length > 0 : true;

  const create = () => {
    const idxRounds = roundRobin(count);
    const fixtures = [];
    idxRounds.forEach((games, ri) => games.forEach(([h, a]) => fixtures.push({ round: ri + 1, home: teams[h], away: teams[a] })));
    if (schedule === "double") {
      idxRounds.forEach((games, ri) => games.forEach(([h, a]) => fixtures.push({ round: idxRounds.length + ri + 1, home: teams[a], away: teams[h] })));
    }
    onCreate({ id: "lg" + Date.now(), name: name.trim(), season, day, teams: teams.map((t, i) => t.trim() || ("Team " + (i + 1))), schedule, playoffs: { on: playoffsOn, qualify }, fixtures, createdAt: Date.now() });
  };

  const RadioCard = ({ active, onClick, title, sub }) => (
    <button onClick={onClick} className="ccs-tap w-full" style={{ textAlign: "left", cursor: "pointer", background: active ? "#fff" : "transparent", border: `1.5px solid ${active ? C.ink : C.line}`, borderRadius: 13, padding: "14px 15px", display: "block", marginBottom: 10 }}>
      <div className="flex items-center justify-between" style={{ gap: 10 }}>
        <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>{title}</span>
        <span style={{ width: 19, height: 19, borderRadius: 19, border: `2px solid ${active ? C.ink : C.cut}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {active && <span style={{ width: 9, height: 9, borderRadius: 9, background: C.ink }} />}
        </span>
      </div>
      <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 5, lineHeight: 1.45 }}>{sub}</div>
    </button>
  );

  return (
    <div className="ccs-up">
      <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
        <button onClick={step === 1 ? onCancel : () => setStep(step - 1)} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0 }}>
          <ArrowLeft size={16} /> {step === 1 ? "Cancel" : "Back"}
        </button>
        <span style={eyebrow}>New league &middot; {step}/4</span>
      </div>

      <div className="flex" style={{ gap: 6, marginBottom: 22 }}>
        {steps.map((sName, i) => (
          <div key={sName} style={{ flex: 1 }}>
            <div style={{ height: 4, borderRadius: 4, background: i < step ? C.ink : C.line }} />
            <div style={{ fontSize: 10, letterSpacing: 0.4, color: i + 1 === step ? C.ink : C.inkFaint, fontWeight: i + 1 === step ? 700 : 500, marginTop: 6 }}>{sName}</div>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="ccs-up">
          <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, margin: "0 0 4px" }}>League basics</h2>
          <div style={{ fontSize: 13, color: C.inkFaint, marginBottom: 20 }}>Name it and set when it runs.</div>
          <div style={{ marginBottom: 16 }}>
            <div style={label}>League name</div>
            <input value={name} onChange={(e) => setName(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="e.g. Wednesday Over 35" style={inputStyle} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={label}>Season</div>
            <input value={season} onChange={(e) => setSeason(e.target.value)} onFocus={focusScroll} className="ccs-in" style={inputStyle} />
          </div>
          <div>
            <div style={label}>Match day</div>
            <div className="flex" style={{ flexWrap: "wrap", gap: 6 }}>
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((dn) => {
                const on = day === dn;
                return <button key={dn} onClick={() => setDay(dn)} className="ccs-seg" style={{ padding: "8px 11px", borderRadius: 9, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12, border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>{dn.slice(0, 3)}</button>;
              })}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="ccs-up">
          <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, margin: "0 0 4px" }}>Teams</h2>
          <div style={{ fontSize: 13, color: C.inkFaint, marginBottom: 20 }}>How many clubs, and what are they called?</div>
          <div style={label}>Number of teams</div>
          <div className="flex" style={{ gap: 6, marginBottom: 18 }}>
            {[4, 6, 8, 10, 12].map((n) => { const on = count === n; return <button key={n} onClick={() => setCnt(n)} className="ccs-seg" style={{ flex: 1, padding: "11px 0", borderRadius: 10, cursor: "pointer", fontFamily: F.display, fontWeight: 700, fontSize: 15, border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>{n}</button>; })}
          </div>
          <div style={label}>Team names</div>
          {teams.map((t, i) => (
            <div key={i} className="flex items-center" style={{ gap: 10, marginBottom: 8 }}>
              <span style={{ width: 20, textAlign: "right", fontSize: 12, color: C.inkFaint, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>{i + 1}</span>
              <input value={t} onChange={(e) => setTeamName(i, e.target.value)} onFocus={focusScroll} className="ccs-in" style={{ ...inputStyle, padding: "11px 13px" }} />
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="ccs-up">
          <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, margin: "0 0 4px" }}>Format</h2>
          <div style={{ fontSize: 13, color: C.inkFaint, marginBottom: 20 }}>Decide how the season is played.</div>
          <div style={label}>Schedule</div>
          <RadioCard active={schedule === "single"} onClick={() => setSchedule("single")} title="Single round-robin" sub={`Each team plays every other once \u2014 ${rounds} matchweeks, ${regGamesSingle} games.`} />
          <RadioCard active={schedule === "double"} onClick={() => setSchedule("double")} title="Double round-robin" sub={`Home and away \u2014 ${rounds * 2} matchweeks, ${regGamesSingle * 2} games.`} />

          <div style={{ ...label, marginTop: 18 }}>Playoffs</div>
          <div className="flex items-center justify-between" style={{ border: `1px solid ${C.line}`, borderRadius: 13, padding: "14px 15px", marginBottom: playoffsOn ? 10 : 0 }}>
            <div style={{ minWidth: 0, paddingRight: 12 }}>
              <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>Playoff at the end</div>
              <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 3 }}>Top teams advance to a knockout.</div>
            </div>
            <button onClick={() => setPlayoffsOn((v) => !v)} className="ccs-tap" style={{ width: 46, height: 28, borderRadius: 28, border: "none", cursor: "pointer", background: playoffsOn ? C.win : C.cut, position: "relative", flexShrink: 0, transition: "background .2s" }}>
              <span style={{ position: "absolute", top: 3, left: playoffsOn ? 21 : 3, width: 22, height: 22, borderRadius: 22, background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.3)" }} />
            </button>
          </div>
          {playoffsOn && (
            <div className="ccs-up" style={{ border: `1px solid ${C.line}`, borderRadius: 13, padding: "14px 15px" }}>
              <div style={label}>Teams that qualify</div>
              <div className="flex" style={{ gap: 6, marginBottom: 12 }}>
                {qualOptions.map((q) => { const on = qualify === q; return <button key={q} onClick={() => setQualify(q)} className="ccs-seg" style={{ flex: 1, padding: "10px 0", borderRadius: 9, cursor: "pointer", fontFamily: F.display, fontWeight: 700, fontSize: 14, border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>Top {q}</button>; })}
              </div>
              <div style={{ fontSize: 12.5, color: C.inkSoft, background: C.lineSoft, borderRadius: 9, padding: "10px 12px" }}>
                {playoffLabel} &middot; {playoffGames} playoff game{playoffGames === 1 ? "" : "s"}.
              </div>
            </div>
          )}
          <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 16 }}>Points: Win 3 &middot; Draw 1 &middot; Loss 0.</div>
        </div>
      )}

      {step === 4 && (
        <div className="ccs-up">
          <h2 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 22, margin: "0 0 4px" }}>Review</h2>
          <div style={{ fontSize: 13, color: C.inkFaint, marginBottom: 20 }}>Check it over, then create.</div>
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
            {[
              ["League", name.trim() || "\u2014"],
              ["Season", season + " \u00b7 " + day + " nights"],
              ["Teams", count + " clubs"],
              ["Schedule", schedule === "double" ? "Double round-robin" : "Single round-robin"],
              ["Matchweeks", String(matchweeks)],
              ["Regular games", String(regGames)],
              ["Playoffs", playoffsOn ? (playoffLabel + " (top " + qualify + ")") : "None"],
              ["Total games", String(totalGames)],
            ].map(([k, v], i) => (
              <div key={k} className="flex items-center justify-between" style={{ padding: "12px 15px", borderTop: i ? `1px solid ${C.lineSoft}` : "none", gap: 12 }}>
                <span style={{ fontSize: 11, color: C.inkFaint, textTransform: "uppercase", letterSpacing: 0.5, fontWeight: 700 }}>{k}</span>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14, color: C.ink, textAlign: "right", minWidth: 0 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 14, lineHeight: 1.5 }}>
            We'll generate the full fixture list automatically. You can review the schedule and standings right after.
          </div>
        </div>
      )}

      <div style={{ marginTop: 26 }}>
        {step < 4 ? (
          <button onClick={() => canNext && setStep(step + 1)} disabled={!canNext} className="ccs-tap" style={{ width: "100%", padding: "15px", borderRadius: 13, border: "none", cursor: canNext ? "pointer" : "not-allowed", background: canNext ? C.ink : C.cut, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15.5 }}>
            Continue
          </button>
        ) : (
          <button onClick={create} className="ccs-tap" style={{ width: "100%", padding: "15px", borderRadius: 13, border: "none", cursor: "pointer", background: C.accent, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15.5 }}>
            Create league
          </button>
        )}
        {step === 1 && <div style={{ fontSize: 11, color: C.inkFaint, textAlign: "center", marginTop: 10 }}>{canNext ? "\u00a0" : "Enter a league name to continue"}</div>}
      </div>
    </div>
  );
}

function LeagueDetail({ league, established, onBack, onDelete, leagueRefs, setLeagueRefs, refApps, setRefApps, gameRefs, setGameRefs, canManageRefs = true, venues = [], gameVenues = {}, setGameVenues, canManageVenues = true }) {
  const lg = league;
  const kbInset = useKeyboardInset();
  const [addRefOpen, setAddRefOpen] = useState(false);
  const [assignGame, setAssignGame] = useState(null);
  const [venueGame, setVenueGame] = useState(null);
  const matchweeks = lg.fixtures.reduce((m, f) => Math.max(m, f.round), 0);
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const whiteFaint = { fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginTop: 2 };
  const byRound = {};
  lg.fixtures.forEach((f) => { (byRound[f.round] = byRound[f.round] || []).push(f); });
  const rounds = Object.keys(byRound).map(Number).sort((a, b) => a - b);
  const fmtLabel = lg.schedule === "double" ? "Double round-robin" : "Single round-robin";
  const playoffLabel = lg.playoffs.on ? (lg.playoffs.qualify === 2 ? "Final" : "Top " + lg.playoffs.qualify + " playoff") : "No playoff";
  const cell = { width: 26, textAlign: "center", fontSize: 13, color: C.inkSoft };

  const assigned = leagueRefs[lg.id] || [];
  const apps = refApps[lg.id] || [];
  const addRef = (name) => { setLeagueRefs((p) => ({ ...p, [lg.id]: [...(p[lg.id] || []), name] })); setAddRefOpen(false); };
  const removeRef = (name) => setLeagueRefs((p) => ({ ...p, [lg.id]: (p[lg.id] || []).filter((x) => x !== name) }));
  const acceptApp = (name) => { setLeagueRefs((p) => ({ ...p, [lg.id]: [...(p[lg.id] || []), name] })); setRefApps((p) => ({ ...p, [lg.id]: (p[lg.id] || []).filter((a) => a.name !== name) })); };
  const declineApp = (name) => setRefApps((p) => ({ ...p, [lg.id]: (p[lg.id] || []).filter((a) => a.name !== name) }));
  const gkey = (f) => `${lg.id}::${f.round}::${f.home}::${f.away}`;
  const setGameRef = (key, name) => { setGameRefs((p) => ({ ...p, [key]: name })); setAssignGame(null); };
  const setGameVenue = (key, name) => { setGameVenues && setGameVenues((p) => ({ ...p, [key]: name })); setVenueGame(null); };
  const addable = REF_POOL.filter((r) => !assigned.includes(r));

  const standings = established ? standingsFor(lg, lg.fixtures) : null;
  const stRows = standings || lg.teams.map((t) => ({ team: t, P: 0, W: 0, D: 0, L: 0, Pts: 0 }));

  const RefChip = ({ name }) => {
    const st = refStats(name);
    return (
      <span style={{ fontSize: 9.5, letterSpacing: 0.5, textTransform: "uppercase", fontWeight: 700, color: C.info, background: "#EFF6FF", borderRadius: 5, padding: "2px 6px" }}>{refLevel(st.career)}</span>
    );
  };

  return (
    <div className="ccs-up">
      <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 6 }}>
        <ArrowLeft size={16} /> Organizer
      </button>

      <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#71717A", fontWeight: 700 }}>{established ? "Established league" : "Your league · Draft"}</div>
        <h1 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 26, margin: "8px 0 0", color: "#fff", lineHeight: 1.05 }}>{lg.name}</h1>
        <div style={{ fontSize: 13, color: "#A1A1AA", marginTop: 8 }}>{lg.season} &middot; {lg.day} nights</div>
        <div className="flex" style={{ gap: 22, marginTop: 16 }}>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 21, color: "#fff" }}>{lg.teams.length}</div><div style={whiteFaint}>Teams</div></div>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 21, color: "#fff" }}>{matchweeks}</div><div style={whiteFaint}>Matchweeks</div></div>
          <div><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 21, color: "#fff" }}>{assigned.length}</div><div style={whiteFaint}>Officials</div></div>
        </div>
      </div>

      <div className="flex" style={{ flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        {[fmtLabel, "Win 3 · Draw 1 · Loss 0", playoffLabel].map((c) => (
          <span key={c} style={{ fontSize: 12, fontWeight: 700, color: C.inkSoft, background: C.lineSoft, borderRadius: 8, padding: "7px 11px" }}>{c}</span>
        ))}
      </div>

      {/* Match officials */}
      <div style={{ ...eyebrow, marginTop: 24, marginBottom: 4 }}>Match officials</div>
      <div style={{ fontSize: 11.5, color: C.inkFaint, marginBottom: 10 }}>The referee pool for this league. Assigned by the association manager.</div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
        {assigned.length === 0 && <div style={{ padding: "14px 15px", fontSize: 13, color: C.inkFaint }}>No officials assigned yet.</div>}
        {assigned.map((name, i) => {
          const st = refStats(name);
          return (
            <div key={name} className="flex items-center justify-between" style={{ padding: "12px 15px", borderTop: i ? `1px solid ${C.lineSoft}` : "none", gap: 10 }}>
              <span style={{ minWidth: 0 }}>
                <span className="flex items-center" style={{ gap: 8 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: name === "You" ? C.accent : C.ink }}>{name}</span>
                  <RefChip name={name} />
                </span>
                <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>{st.career} games &middot; since {refSince(name)}</span>
              </span>
              {canManageRefs && <button onClick={() => removeRef(name)} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.inkFaint, padding: 6, display: "flex" }} aria-label="Remove"><X size={16} /></button>}
            </div>
          );
        })}
      </div>
      {canManageRefs && (
        <button onClick={() => setAddRefOpen(true)} className="ccs-tap" style={{ marginTop: 10, width: "100%", padding: "12px", borderRadius: 12, border: `1px dashed ${C.cut}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
          <Plus size={16} /> Add referee
        </button>
      )}

      {apps.length > 0 && (
        <>
          <div style={{ ...eyebrow, marginTop: 20, marginBottom: 10 }}>Referee applications &middot; {apps.length}</div>
          {apps.map((app) => {
            const st = refStats(app.name);
            return (
              <div key={app.name} style={{ border: `1px solid ${C.line}`, borderRadius: 13, padding: "13px 15px", marginBottom: 10 }}>
                <div className="flex items-center justify-between" style={{ gap: 10 }}>
                  <span style={{ minWidth: 0 }}>
                    <span className="flex items-center" style={{ gap: 8 }}>
                      <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: app.name === "You" ? C.accent : C.ink }}>{app.name}</span>
                      <RefChip name={app.name} />
                    </span>
                    <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>{st.career} games &middot; {st.onTime}% on time</span>
                  </span>
                </div>
                {canManageRefs ? (
                  <div className="flex" style={{ gap: 8, marginTop: 11 }}>
                    <button onClick={() => acceptApp(app.name)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", background: C.win, color: "#fff", fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Accept</button>
                    <button onClick={() => declineApp(app.name)} className="ccs-tap" style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${C.line}`, cursor: "pointer", background: "none", color: C.inkSoft, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Decline</button>
                  </div>
                ) : (
                  <div style={{ marginTop: 11, fontSize: 11.5, color: C.inkFaint }}>Awaiting an official with referee rights.</div>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* Standings */}
      <div style={{ ...eyebrow, marginTop: 24, marginBottom: 10 }}>Standings &middot; {established ? "live" : "preseason"}</div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
        <div className="flex items-center" style={{ padding: "9px 14px", background: C.lineSoft, fontSize: 10.5, letterSpacing: 0.5, color: C.inkFaint, fontWeight: 700, textTransform: "uppercase" }}>
          <span style={{ width: 20 }}>#</span><span style={{ flex: 1 }}>Team</span>
          <span style={{ width: 26, textAlign: "center" }}>P</span><span style={{ width: 26, textAlign: "center" }}>W</span><span style={{ width: 26, textAlign: "center" }}>D</span><span style={{ width: 26, textAlign: "center" }}>L</span><span style={{ width: 34, textAlign: "center" }}>Pts</span>
        </div>
        {stRows.map((r, i) => (
          <div key={r.team + i} className="flex items-center" style={{ padding: "11px 14px", borderTop: `1px solid ${C.lineSoft}`, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ width: 20, color: C.inkFaint, fontSize: 13 }}>{i + 1}</span>
            <span style={{ flex: 1, fontFamily: F.display, fontWeight: 700, fontSize: 14, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.team}</span>
            <span style={cell}>{r.P}</span><span style={cell}>{r.W}</span><span style={cell}>{r.D}</span><span style={cell}>{r.L}</span>
            <span style={{ width: 34, textAlign: "center", fontFamily: F.display, fontWeight: 700, fontSize: 14 }}>{r.Pts}</span>
          </div>
        ))}
      </div>

      {/* Schedule + per-game ref assignment */}
      <div style={{ ...eyebrow, marginTop: 24, marginBottom: 4 }}>Schedule &middot; {matchweeks} matchweeks</div>
      <div style={{ fontSize: 11.5, color: C.inkFaint, marginBottom: 10 }}>Assign an official to each game from the league pool.</div>
      {rounds.map((rn) => (
        <div key={rn} style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 13, color: C.inkSoft, marginBottom: 6 }}>Matchweek {rn}</div>
          <div style={{ border: `1px solid ${C.line}`, borderRadius: 12, overflow: "hidden" }}>
            {byRound[rn].map((f, i) => {
              const k = gkey(f);
              const ref = gameRefs[k];
              const ven = gameVenues[k] || f.field;
              return (
                <div key={i} style={{ padding: "10px 13px", borderTop: i ? `1px solid ${C.lineSoft}` : "none" }}>
                  <div className="flex items-center" style={{ gap: 8 }}>
                    <span style={{ flex: 1, textAlign: "right", fontSize: 13, color: C.ink, fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.home}</span>
                    <span style={{ fontSize: 11, color: C.inkFaint, fontWeight: 700, padding: "0 4px" }}>v</span>
                    <span style={{ flex: 1, textAlign: "left", fontSize: 13, color: C.ink, fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.away}</span>
                  </div>
                  <button onClick={() => canManageRefs && assigned.length && setAssignGame(k)} className="ccs-tap"
                    style={{ marginTop: 7, width: "100%", padding: "7px 10px", borderRadius: 8, cursor: (canManageRefs && assigned.length) ? "pointer" : "default",
                      border: `1px solid ${ref ? C.line : C.lineSoft}`, background: ref ? "#EFF6FF" : "transparent",
                      color: ref ? C.info : C.inkFaint, fontFamily: F.body, fontWeight: 700, fontSize: 11.5, textAlign: "center" }}>
                    {ref ? `Referee: ${ref}` : !canManageRefs ? "No referee assigned" : assigned.length ? "+ Assign referee" : "Assign officials to the league first"}
                  </button>
                  <button onClick={() => canManageVenues && setVenueGame(k)} className="ccs-tap"
                    style={{ marginTop: 6, width: "100%", padding: "7px 10px", borderRadius: 8, cursor: canManageVenues ? "pointer" : "default",
                      border: `1px solid ${ven ? C.line : C.lineSoft}`, background: ven ? "#FAFAF7" : "transparent",
                      color: ven ? C.ink : C.inkFaint, fontFamily: F.body, fontWeight: 700, fontSize: 11.5, textAlign: "center" }}>
                    {ven ? `Venue: ${ven}` : !canManageVenues ? "Venue TBD" : "+ Set venue"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {onDelete && (
        <button onClick={onDelete} className="ccs-tap" style={{ marginTop: 10, width: "100%", padding: "13px", borderRadius: 12, border: `1px solid ${C.line}`, background: "none", cursor: "pointer", color: C.loss, fontFamily: F.body, fontWeight: 700, fontSize: 13.5 }}>
          Delete this league
        </button>
      )}

      {/* add referee sheet */}
      {addRefOpen && (
        <div onClick={() => setAddRefOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Add a referee</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>Pick from the referee pool.</div>
            {addable.length === 0 && <div style={{ fontSize: 13, color: C.inkFaint, padding: "8px 0" }}>Everyone is already assigned.</div>}
            {addable.map((name) => {
              const st = refStats(name);
              return (
                <button key={name} onClick={() => addRef(name)} className="ccs-tap flex items-center justify-between w-full"
                  style={{ padding: "13px 4px", borderBottom: `1px solid ${C.lineSoft}`, background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                  <span>
                    <span className="flex items-center" style={{ gap: 8 }}>
                      <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: name === "You" ? C.accent : C.ink }}>{name}</span>
                      <RefChip name={name} />
                    </span>
                    <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>{st.career} games &middot; {st.onTime}% on time</span>
                  </span>
                  <Plus size={17} color={C.inkFaint} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* assign-to-game sheet */}
      {assignGame && (
        <div onClick={() => setAssignGame(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Assign referee</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>{assignGame.split("::").slice(2).join(" v ")}</div>
            {assigned.map((name) => (
              <button key={name} onClick={() => setGameRef(assignGame, name)} className="ccs-tap flex items-center justify-between w-full"
                style={{ padding: "13px 4px", borderBottom: `1px solid ${C.lineSoft}`, background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                <span className="flex items-center" style={{ gap: 8 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: name === "You" ? C.accent : C.ink }}>{name}</span>
                  <RefChip name={name} />
                </span>
                {gameRefs[assignGame] === name ? <Check size={17} color={C.win} /> : <ChevronRight size={16} color={C.inkFaint} />}
              </button>
            ))}
            {gameRefs[assignGame] && (
              <button onClick={() => setGameRef(assignGame, "")} className="ccs-tap" style={{ marginTop: 12, width: "100%", padding: "11px", borderRadius: 10, border: `1px solid ${C.line}`, background: "none", cursor: "pointer", color: C.loss, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Clear assignment</button>
            )}
          </div>
        </div>
      )}

      {venueGame && (
        <div onClick={() => setVenueGame(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Set venue</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>Pick where this game is played. Players get directions from the match page.</div>
            {venues.length === 0 && <div style={{ fontSize: 13, color: C.inkFaint, paddingBottom: 8 }}>No venues yet — add one under Venues &amp; fields.</div>}
            {venues.map((v) => (
              <button key={v.id} onClick={() => setGameVenue(venueGame, v.name)} className="ccs-tap flex items-center justify-between w-full"
                style={{ padding: "13px 4px", borderBottom: `1px solid ${C.lineSoft}`, background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink, display: "block" }}>{v.name}</span>
                  {v.address && <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{v.address}</span>}
                </span>
                {(gameVenues[venueGame] || "") === v.name ? <Check size={17} color={C.win} style={{ flexShrink: 0 }} /> : <ChevronRight size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />}
              </button>
            ))}
            {gameVenues[venueGame] && (
              <button onClick={() => setGameVenue(venueGame, "")} className="ccs-tap" style={{ marginTop: 12, width: "100%", padding: "11px", borderRadius: 10, border: `1px solid ${C.line}`, background: "none", cursor: "pointer", color: C.loss, fontFamily: F.body, fontWeight: 700, fontSize: 13 }}>Clear venue</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RefProfileView({ fixturesByDiv, assignments, leagueRefs, refApps, setRefApps, createdLeagues = [], profile = {}, onBack, onExit }) {
  const me = "You";
  const displayName = profile.name || "Referee";
  const initials = (displayName.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("") || "R").toUpperCase();
  const ref = MARTIN_REF;
  const level = refLevel(ref.career);
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };

  const leaguesAll = [
    ...DIVISIONS.map((d) => ({ id: d.id, label: d.label })),
    ...createdLeagues.map((l) => ({ id: l.id, label: l.name })),
  ];
  const officiating = leaguesAll.filter((L) => (leagueRefs[L.id] || []).includes(me));
  const applied = leaguesAll.filter((L) => (refApps[L.id] || []).some((a) => a.name === me));
  const canApply = leaguesAll.filter((L) => !officiating.some((x) => x.id === L.id) && !applied.some((x) => x.id === L.id));
  const apply = (L) => setRefApps((p) => ({ ...p, [L.id]: [...(p[L.id] || []), { name: me }] }));

  return (
    <div className="ccs-up">
      <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
        <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0 }}>
          <ArrowLeft size={16} /> Overview
        </button>
        <button onClick={onExit} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.inkFaint, fontSize: 12.5, fontWeight: 600, padding: 0 }}>Player view</button>
      </div>

      {/* hero with referee-stripe motif */}
      <div style={{ background: C.ink, borderRadius: 20, overflow: "hidden", color: "#fff", position: "relative" }}>
        <div style={{ height: 9, background: "repeating-linear-gradient(90deg, #FAFAFA 0 9px, #1C1C1C 9px 18px)" }} />
        <div style={{ padding: "20px 20px 22px" }}>
          <div className="flex items-center" style={{ gap: 15 }}>
            <div style={{ width: 64, height: 64, borderRadius: 64, background: "#fff", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontWeight: 800, fontSize: 24, flexShrink: 0, boxShadow: "0 0 0 3px #1C1C1C, 0 0 0 5px #fff" }}>{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 9.5, letterSpacing: 2, textTransform: "uppercase", color: C.accent, fontWeight: 800 }}>Referee</div>
              <h1 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "3px 0 0", color: "#fff", lineHeight: 1.05, overflow: "hidden", textOverflow: "ellipsis" }}>{displayName}</h1>
              <div style={{ fontSize: 12.5, color: "#A1A1AA", marginTop: 5 }}>{level} grade · since {ref.since}</div>
            </div>
          </div>
          <div className="flex" style={{ marginTop: 20, borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 16 }}>
            <div style={{ flex: 1 }}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 23, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{ref.career}</div><div style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginTop: 3 }}>Career</div></div>
            <div style={{ flex: 1 }}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 23, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{ref.season}</div><div style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginTop: 3 }}>This season</div></div>
            <div style={{ flex: 1 }}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 23, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{ref.onTime}%</div><div style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: "#71717A", fontWeight: 700, marginTop: 3 }}>On time</div></div>
          </div>
        </div>
      </div>

      {/* cards shown this season */}
      <div className="flex" style={{ gap: 10, marginTop: 12 }}>
        <div className="flex items-center" style={{ flex: 1, gap: 11, border: "1px solid " + C.line, borderRadius: 13, padding: "13px 15px" }}>
          <span style={{ width: 16, height: 22, borderRadius: 3, background: AMBER, flexShrink: 0 }} />
          <span><span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 20 }}>{ref.yellows}</span><span style={{ fontSize: 11, color: C.inkFaint, display: "block", marginTop: 1 }}>Yellows / season</span></span>
        </div>
        <div className="flex items-center" style={{ flex: 1, gap: 11, border: "1px solid " + C.line, borderRadius: 13, padding: "13px 15px" }}>
          <span style={{ width: 16, height: 22, borderRadius: 3, background: C.accent, flexShrink: 0 }} />
          <span><span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 20 }}>{ref.reds}</span><span style={{ fontSize: 11, color: C.inkFaint, display: "block", marginTop: 1 }}>Reds / season</span></span>
        </div>
      </div>

      {/* honours & badges */}
      <div style={{ ...eyebrow, marginTop: 26, marginBottom: 14 }}>Honours &amp; badges</div>
      <div className="flex" style={{ flexWrap: "wrap", gap: 11 }}>
        {MARTIN_REF_BADGES.map((b) => (
          <div key={b.key} style={{ width: "calc(33.333% - 7.4px)", boxSizing: "border-box", background: "#FAFAF7", border: "1px solid " + C.line, borderRadius: 16, padding: "13px 7px 11px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <img src={b.img} alt={b.title} style={{ width: 76, height: 76, objectFit: "contain", filter: "drop-shadow(0 4px 9px rgba(0,0,0,0.16))" }} />
            <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 12, color: C.ink, marginTop: 9, lineHeight: 1.15 }}>{b.title}</div>
            <div style={{ fontSize: 9.5, color: C.inkFaint, marginTop: 2, lineHeight: 1.2 }}>{b.sub}</div>
          </div>
        ))}
      </div>

      {/* season history */}
      <div style={{ ...eyebrow, marginTop: 26, marginBottom: 12 }}>Season history</div>
      <div style={{ border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
        {MARTIN_REF_HISTORY.map((h, i) => (
          <div key={h.season} className="flex items-center justify-between"
            style={{ padding: "12px 14px", gap: 10, borderTop: i === 0 ? "none" : "1px solid " + C.lineSoft, background: h.current ? "#FAFAF7" : h.summary ? "#FCFCFB" : "#fff" }}>
            <div style={{ minWidth: 0 }}>
              <div className="flex items-center" style={{ gap: 7 }}>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14, color: h.summary ? C.inkSoft : C.ink }}>{h.season}</span>
                {h.current && <span style={{ fontSize: 8.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.info, border: "1px solid " + C.info, borderRadius: 4, padding: "1px 5px" }}>Now</span>}
              </div>
              <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.league}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 16, color: C.ink, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{h.games}</div>
              <div style={{ fontSize: 9.5, color: C.inkFaint, marginTop: 3 }}>games{h.summary ? "" : " · " + h.yellows + "Y " + h.reds + "R"}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 10.5, color: C.inkFaint, marginTop: 9, lineHeight: 1.5 }}>Sample officiating record for demonstration — not yet linked to live results.</div>

      {/* leagues you officiate */}
      <div style={{ ...eyebrow, marginTop: 26, marginBottom: 10 }}>Leagues you officiate</div>
      {officiating.length === 0 ? (
        <div style={{ border: "1px solid " + C.line, borderRadius: 13, padding: "14px 15px", fontSize: 13, color: C.inkFaint }}>None yet — apply below to get on a league's roster.</div>
      ) : officiating.map((L) => (
        <div key={L.id} className="flex items-center justify-between" style={{ border: "1px solid " + C.line, borderRadius: 13, padding: "13px 15px", marginBottom: 10, gap: 10 }}>
          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{L.label}</span>
          <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.win, background: "#F0FDF4", borderRadius: 5, padding: "3px 8px", flexShrink: 0 }}>On roster</span>
        </div>
      ))}

      {/* apply for leagues */}
      {(canApply.length > 0 || applied.length > 0) && (
        <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>Apply for leagues</div>
      )}
      {applied.map((L) => (
        <div key={L.id} className="flex items-center justify-between" style={{ border: "1px solid " + C.line, borderRadius: 13, padding: "13px 15px", marginBottom: 10, gap: 10 }}>
          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{L.label}</span>
          <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: C.draw, background: "#FEF3C7", borderRadius: 5, padding: "3px 8px", flexShrink: 0 }}>Applied</span>
        </div>
      ))}
      {canApply.map((L) => (
        <div key={L.id} className="flex items-center justify-between" style={{ border: "1px solid " + C.line, borderRadius: 13, padding: "11px 12px 11px 15px", marginBottom: 10, gap: 10 }}>
          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{L.label}</span>
          <button onClick={() => apply(L)} className="ccs-tap" style={{ flexShrink: 0, background: C.ink, color: "#fff", border: "none", cursor: "pointer", padding: "8px 14px", borderRadius: 9, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>Apply</button>
        </div>
      ))}

      <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 18, lineHeight: 1.5 }}>
        Applications route to each league's association manager, who adds you to the official pool.
      </div>
    </div>
  );
}

function RolesHub({ roles = {}, leagueManagers = {}, lmInvites = {}, setLmInvites, onAssoc, onLeague, onClub, onTeam, onRef, onProfile, onBack }) {
  const kbInset = useKeyboardInset();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invLeague, setInvLeague] = useState((roles.leagueManager && roles.leagueManager[0]) || DIVISIONS[0].id);
  const [invName, setInvName] = useState("");
  const [inviteMine, setInviteMine] = useState(false);
  const eyebrow = { fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 };
  const lgLabel = (id) => (DIVISIONS.find((d) => d.id === id) || {}).label || id;
  const clubName = (id) => (CLUBS[id] || {}).name || id;
  const sendInvite = () => {
    const n = invName.trim(); if (!n) return;
    setLmInvites && setLmInvites((p) => ({ ...p, [invLeague]: [...(p[invLeague] || []), { name: n }] }));
    setInvName(""); setInviteOpen(false);
  };

  const Card = ({ title, tag, accent, scope, desc, onOpen, openLabel = "Open", children }) => (
    <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, padding: "14px 15px", marginBottom: 10 }}>
      <div className="flex items-center justify-between" style={{ gap: 10 }}>
        <span style={{ minWidth: 0 }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 16, color: C.ink }}>{title}</span>
            {tag && <span style={{ fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: accent || C.info, background: `${accent || C.info}14`, borderRadius: 5, padding: "2px 6px" }}>{tag}</span>}
          </span>
          {scope && <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 3 }}>{scope}</span>}
        </span>
        {onOpen && <button onClick={onOpen} className="ccs-tap" style={{ flexShrink: 0, background: C.ink, color: "#fff", border: "none", cursor: "pointer", padding: "8px 13px", borderRadius: 9, fontFamily: F.body, fontWeight: 700, fontSize: 12.5 }}>{openLabel}</button>}
      </div>
      {desc && <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 8, lineHeight: 1.45 }}>{desc}</div>}
      {children}
    </div>
  );
  const EntityRow = ({ label, onClick }) => (
    <button onClick={onClick} className="ccs-tap flex items-center justify-between w-full"
      style={{ background: "none", border: "none", borderTop: `1px solid ${C.lineSoft}`, cursor: "pointer", textAlign: "left", padding: "11px 0 3px", marginTop: 8 }}>
      <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14, color: C.ink, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <ChevronRight size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
    </button>
  );

  const tiers = [
    { name: "Association manager", who: "Owns Crescent City Soccer", mult: "One · preinstalled", held: !!roles.associationManager },
    { name: "League manager", who: "Owns a league", mult: "Many per league", held: (roles.leagueManager || []).length > 0 },
    { name: "Club owner", who: "Owns a club (one or more teams)", mult: "Many", held: (roles.clubOwner || []).length > 0 },
    { name: "Team manager", who: "Runs a team day to day", mult: "Many per team", held: (roles.teamManager || []).length > 0 },
    { name: "Team captain", who: "Leads the team on the pitch", mult: "Many per team", held: (roles.captain || []).length > 0 },
    { name: "Player", who: "Plays in the league", mult: "The base · everyone", held: true },
  ];

  return (
    <div className="ccs-up">
      <button onClick={onBack} className="ccs-tap flex items-center" style={{ gap: 6, background: "none", border: "none", cursor: "pointer", color: C.inkSoft, fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 6 }}>
        <ArrowLeft size={16} /> Profile
      </button>

      <div style={{ background: C.ink, borderRadius: 18, padding: 22, color: "#fff" }}>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#71717A", fontWeight: 700 }}>Identity</div>
        <h1 style={{ fontFamily: F.display, fontWeight: 800, fontSize: 25, margin: "8px 0 0", color: "#fff", lineHeight: 1.08 }}>Roles &amp; access</h1>
        <div style={{ fontSize: 13, color: "#A1A1AA", marginTop: 8, lineHeight: 1.5 }}>
          Everyone starts as a player. Roles stack &mdash; you can hold many at once, each with its own console.
        </div>
      </div>

      <div style={{ ...eyebrow, marginTop: 22, marginBottom: 10 }}>Your roles</div>

      {roles.associationManager && (
        <Card title="Association manager" tag="Owner" accent={C.accent} scope="Crescent City Soccer"
          desc="You own the association. Create leagues and invite league managers to run them." onOpen={onAssoc} openLabel="Open console">
          <div style={{ marginTop: 12, borderTop: `1px solid ${C.lineSoft}`, paddingTop: 12 }}>
            <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>League managers</div>
            {DIVISIONS.map((d) => {
              const mgrs = leagueManagers[d.id] || [];
              const inv = lmInvites[d.id] || [];
              if (!mgrs.length && !inv.length) return null;
              return (
                <div key={d.id} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: C.inkSoft }}>{d.label}</div>
                  <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 2 }}>
                    {mgrs.join(", ")}{mgrs.length && inv.length ? " · " : ""}{inv.map((x) => `${x.name} (invited)`).join(", ")}
                  </div>
                </div>
              );
            })}
            <button onClick={() => { setInviteMine(false); setInviteOpen(true); }} className="ccs-tap" style={{ marginTop: 4, width: "100%", padding: "10px", borderRadius: 10, border: `1px dashed ${C.cut}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Plus size={15} /> Invite a league manager
            </button>
          </div>
        </Card>
      )}

      {(roles.leagueManager || []).length > 0 && (
        <Card title="League manager" tag="League owner" accent={C.info}
          scope={(roles.leagueManager || []).map(lgLabel).join(" · ")}
          desc="Run the leagues you own — schedule, officials and results. You can appoint co-managers." onOpen={onLeague} openLabel="Open console">
          <button onClick={() => { setInviteMine(true); setInvLeague((roles.leagueManager || [])[0] || DIVISIONS[0].id); setInviteOpen(true); }} className="ccs-tap" style={{ marginTop: 12, width: "100%", padding: "10px", borderRadius: 10, border: `1px dashed ${C.cut}`, background: "none", cursor: "pointer", color: C.ink, fontFamily: F.body, fontWeight: 700, fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Plus size={15} /> Appoint a league manager
          </button>
        </Card>
      )}

      {(roles.clubOwner || []).length > 0 && (
        <Card title="Club owner" tag="Club" accent={C.info} desc="A club can field one or more teams across leagues.">
          {(roles.clubOwner || []).map((id) => <EntityRow key={id} label={clubName(id)} onClick={() => onClub(id)} />)}
        </Card>
      )}

      {(roles.teamManager || []).length > 0 && (
        <Card title="Team manager" tag="Team" accent={C.info} desc="Squad, payments, applications and line-ups.">
          {(roles.teamManager || []).map((t) => <EntityRow key={t} label={t} onClick={() => onTeam(t)} />)}
        </Card>
      )}

      {(roles.captain || []).length > 0 && (
        <Card title="Team captain" tag="Many" accent={C.draw} desc="On-pitch leader. A team can have several.">
          {(roles.captain || []).map((t) => <EntityRow key={t} label={t} onClick={() => onTeam(t)} />)}
        </Card>
      )}

      {roles.referee && (
        <Card title="Referee" tag="Official" accent={C.win} scope="Cross-cutting role"
          desc="Officiate matches, log goals and cards. Sits alongside every other role." onOpen={onRef} openLabel="Open whistle" />
      )}

      <Card title="Player" tag="Base" accent={C.inkSoft} scope="You"
        desc="Everyone has this. Your profile, stats and team membership." onOpen={onProfile} openLabel="View profile" />

      <div style={{ ...eyebrow, marginTop: 24, marginBottom: 10 }}>The structure</div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, overflow: "hidden" }}>
        {tiers.map((t, i) => (
          <div key={t.name} className="flex items-center justify-between" style={{ padding: "13px 15px", borderTop: i ? `1px solid ${C.lineSoft}` : "none", gap: 10 }}>
            <span className="flex items-start" style={{ gap: 10, minWidth: 0 }}>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 12, color: C.inkFaint, width: 14, flexShrink: 0, marginTop: 2 }}>{i + 1}</span>
              <span style={{ minWidth: 0 }}>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 14.5, color: C.ink }}>{t.name}</span>
                <span style={{ fontSize: 11.5, color: C.inkFaint, display: "block", marginTop: 2 }}>{t.who} &middot; {t.mult}</span>
              </span>
            </span>
            <span style={{ flexShrink: 0, fontSize: 10, letterSpacing: 1, textTransform: "uppercase", fontWeight: 800, color: t.held ? C.win : C.inkFaint, background: t.held ? "#F0FDF4" : C.lineSoft, borderRadius: 5, padding: "3px 8px" }}>{t.held ? "You" : "\u2014"}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 10, lineHeight: 1.5 }}>
        Referee is a separate track alongside all of these &mdash; {roles.referee ? "active for you." : "not active for you."} Roles are session-only in this prototype.
      </div>

      {inviteOpen && (
        <div onClick={() => setInviteOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <CloseX />
          <div ref={sheetMount} onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 600, margin: "0 auto", background: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: "18px 18px 26px", boxShadow: "0 -10px 40px rgba(0,0,0,0.2)", maxHeight: `calc(86vh - ${kbInset}px)`, overflowY: "auto", transform: kbInset ? `translateY(-${kbInset}px)` : "none", transition: "transform .22s cubic-bezier(.2,.7,.3,1)" }}>
            <div style={{ width: 38, height: 4, borderRadius: 4, background: C.line, margin: "0 auto 14px" }} />
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 18, marginBottom: 4 }}>Invite a league manager</div>
            <div style={{ fontSize: 12.5, color: C.inkFaint, marginBottom: 14 }}>They co-own and help run the league with you.</div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>League</div>
            <div className="flex" style={{ flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {(inviteMine ? DIVISIONS.filter((d) => (roles.leagueManager || []).includes(d.id)) : DIVISIONS).map((d) => { const on = invLeague === d.id; return (
                <button key={d.id} onClick={() => setInvLeague(d.id)} className="ccs-seg" style={{ padding: "8px 12px", borderRadius: 9, cursor: "pointer", fontFamily: F.body, fontWeight: 700, fontSize: 12.5, border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent", color: on ? "#fff" : C.inkSoft }}>{d.label}</button>
              ); })}
            </div>
            <div style={{ fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700, marginBottom: 8 }}>Name or email</div>
            <input value={invName} onChange={(e) => setInvName(e.target.value)} onFocus={focusScroll} className="ccs-in" placeholder="e.g. Renata P. or renata@email.com"
              style={{ width: "100%", padding: "13px 14px", border: `1px solid ${C.line}`, borderRadius: 11, fontFamily: F.body, color: C.ink, background: "#fff", outline: "none" }} />
            <button onClick={sendInvite} className="ccs-tap" style={{ width: "100%", marginTop: 16, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer", background: invName.trim() ? C.ink : C.cut, color: "#fff", fontFamily: F.display, fontWeight: 700, fontSize: 15 }}>
              Send invite
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
