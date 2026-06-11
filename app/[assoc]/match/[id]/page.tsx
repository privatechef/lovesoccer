import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AMBER, C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { RsvpPanel } from "./rsvp";
import { ConfirmPanel } from "./confirm-panel";
import { MatchAdmin } from "./match-admin";

const TZ = "America/Chicago";
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });

// Prototype mapsDir: precise coords when present, else the address/name.
const mapsDir = (v: { address: string | null; name: string; lat: number | null; lng: number | null }) => {
  const dest = v.lat != null && v.lng != null ? `${v.lat},${v.lng}` : v.address || v.name || "";
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
};

// Prototype VenueCard — verbatim port (interactive map header, directions button).
function VenueCard({
  venue,
  label = "Venue",
}: {
  venue: { name: string; address: string | null; note: string | null; lat: number | null; lng: number | null };
  label?: string;
}) {
  return (
    <div
      style={{
        border: `1px solid ${C.line}`, borderRadius: 16, overflow: "hidden", background: "#fff",
        display: "flex", flexDirection: "column", width: "100%",
      }}
    >
      <div aria-hidden style={{ flexShrink: 0, position: "relative", height: 88, background: "linear-gradient(157deg,#1E1E22,#0A0A0A)", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute", inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <svg viewBox="0 0 300 88" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M-10 66 C60 52, 90 38, 150 44 S260 28, 320 16" fill="none" stroke="rgba(229,52,31,0.5)" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" />
        </svg>
        <span style={{ position: "absolute", left: "50%", top: "48%", transform: "translate(-50%,-100%)" }}>
          <span
            style={{
              display: "block", width: 17, height: 17, borderRadius: "50% 50% 50% 0", background: C.accent,
              transform: "rotate(-45deg)", border: "2px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
            }}
          />
        </span>
        <span style={{ position: "absolute", left: 13, top: 11, fontSize: 9.5, letterSpacing: 1.7, textTransform: "uppercase", color: "#A1A1AA", fontWeight: 700 }}>
          {label}
        </span>
      </div>
      <div style={{ padding: "13px 15px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 17, color: C.ink }}>{venue.name}</div>
        {venue.address && (
          <div style={{ fontSize: 12.5, color: C.inkSoft, marginTop: 3, lineHeight: 1.35 }}>{venue.address}</div>
        )}
        {venue.note && <div style={{ fontSize: 11.5, color: C.inkFaint, marginTop: 4 }}>{venue.note}</div>}
        <a
          href={mapsDir(venue)}
          target="_blank"
          rel="noopener noreferrer"
          className="ccs-tap flex items-center justify-center"
          style={{
            marginTop: 13, gap: 7, width: "100%", padding: "12px", borderRadius: 12, background: C.ink,
            color: "#fff", textDecoration: "none", fontFamily: F.display, fontWeight: 700, fontSize: 14.5,
          }}
        >
          Directions <ExternalLink size={15} color="#fff" />
        </a>
      </div>
    </div>
  );
}

function CardChip({ color }: { color: "Y" | "R" }) {
  return (
    <span
      style={{
        width: 9, height: 13, borderRadius: 2, display: "inline-block", flexShrink: 0,
        background: color === "R" ? C.accent : AMBER,
        border: color === "R" ? "none" : "1px solid rgba(0,0,0,0.14)",
      }}
    />
  );
}
const GoalDot = () => (
  <span style={{ width: 8, height: 8, borderRadius: 8, background: C.ink, display: "inline-block", flexShrink: 0 }} />
);

export default async function MatchPage({
  params,
}: {
  params: Promise<{ assoc: string; id: string }>;
}) {
  const { assoc, id } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: match } = await supabase
    .from("matches")
    .select(
      `id, status, result_status, matchweek, home_score, away_score, kickoff_at, venue_id,
       league:leagues!inner(id, name, slug, association_id, season:seasons(name)),
       home:teams!matches_home_team_id_fkey(id, name),
       away:teams!matches_away_team_id_fkey(id, name),
       venue:venues(name, address, note, lat, lng)`
    )
    .eq("id", id)
    .single();
  if (!match || match.league.association_id !== association.id) notFound();

  const [{ data: events }, { data: rsvps }, { data: { user } }] = await Promise.all([
    supabase
      .from("match_events")
      .select("id, type, team_id, player_name, minute")
      .eq("match_id", id)
      .order("minute", { ascending: false, nullsFirst: true })
      .order("created_at", { ascending: false }),
    supabase.from("rsvps").select("user_id, status").eq("match_id", id),
    supabase.auth.getUser(),
  ]);

  const counts = { in: 0, maybe: 0, out: 0 };
  let mine: "in" | "maybe" | "out" | null = null;
  for (const r of rsvps ?? []) {
    if (r.status === "in" || r.status === "maybe" || r.status === "out") {
      counts[r.status]++;
      if (user && r.user_id === user.id) mine = r.status;
    }
  }

  const isFinal = match.status === "final" && match.home_score != null && match.away_score != null;
  const isSubmitted = !isFinal && match.result_status === "submitted" && match.home_score != null;
  const isDisputed = !isFinal && match.result_status === "disputed";
  const showScore = isFinal || isSubmitted || isDisputed;

  // panel eligibility (cosmetic — RPCs/policies re-check)
  let canConfirm = false;
  let canAdmin = false;
  let venueOptions: { id: string; name: string }[] = [];
  if (user) {
    const { data: grants } = await supabase
      .from("role_grants")
      .select("role, scope_type, scope_id")
      .eq("user_id", user.id);
    const isLeagueMgr = (grants ?? []).some(
      (g) =>
        (g.role === "league_manager" && g.scope_type === "league" && g.scope_id === match.league.id) ||
        (g.role === "association_manager" && g.scope_type === "association" && g.scope_id === association.id)
    );
    canAdmin = isLeagueMgr;
    canConfirm =
      match.result_status === "submitted" &&
      (isLeagueMgr ||
        (grants ?? []).some(
          (g) =>
            g.role === "team_manager" && g.scope_type === "team" &&
            (g.scope_id === match.home.id || g.scope_id === match.away.id)
        ));
    if (canAdmin) {
      const { data: vs } = await supabase
        .from("venues").select("id, name").eq("association_id", association.id).order("name");
      venueOptions = vs ?? [];
    }
  }
  // Chicago-local value for the datetime-local input
  const kickoffLocal = match.kickoff_at
    ? new Date(match.kickoff_at).toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16).replace(" ", "T")
    : null;

  const teamName = (tid: string | null) =>
    tid === match.home.id ? match.home.name : tid === match.away.id ? match.away.name : "";
  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;

  return (
    <Shell name={association.name} season={match.league.season?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="player">
      <div className="ccs-up">
        <Link
          href={`/${association.slug}/fixtures?league=${match.league.slug}`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Fixtures
        </Link>

        {/* fixture line */}
        <div style={{ textAlign: "center", marginTop: 12, fontSize: 11.5, color: C.inkFaint, letterSpacing: 0.3 }}>
          {match.league.name} · Matchweek {match.matchweek ?? "—"}
          {match.kickoff_at ? ` · ${fmtDate(match.kickoff_at)}` : ""}
        </div>

        {/* scoreboard */}
        <div className="flex items-start" style={{ marginTop: 18 }}>
          {([
            [match.home, match.home_score, 0],
            [match.away, match.away_score, 1],
          ] as [{ id: string; name: string }, number | null, number][]).map(([team, score, idx]) => (
            <div
              key={team.id}
              style={{
                flex: 1, textAlign: "center", padding: idx === 0 ? "0 14px 0 0" : "0 0 0 14px",
                borderRight: idx === 0 ? `1px solid ${C.line}` : "none",
              }}
            >
              <Link
                href={`/${association.slug}/teams/${team.id}`}
                className="ccs-tap"
                style={{
                  display: "block", fontFamily: F.display, fontWeight: 600, fontSize: 13,
                  color: C.inkSoft, overflow: "hidden", textOverflow: "ellipsis",
                  whiteSpace: "nowrap", textDecoration: "none",
                }}
              >
                {team.name}
              </Link>
              <div
                style={{
                  fontFamily: F.display, fontWeight: 800, fontSize: 50, lineHeight: 1,
                  color: isFinal ? C.ink : C.inkSoft,
                  fontVariantNumeric: "tabular-nums", margin: "6px 0 4px",
                }}
              >
                {showScore ? score : "–"}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            textAlign: "center", marginTop: 2, fontSize: 10.5, fontWeight: 700, letterSpacing: 1,
            textTransform: "uppercase",
            color: isFinal ? C.ink : isSubmitted ? C.draw : isDisputed ? C.accent : C.inkFaint,
          }}
        >
          {isFinal
            ? "Final"
            : isSubmitted
            ? "Awaiting confirmation"
            : isDisputed
            ? "Result disputed"
            : match.status === "postponed"
            ? "Postponed"
            : match.kickoff_at
            ? `${fmtTime(match.kickoff_at)} kickoff`
            : "Scheduled"}
        </div>

        {canConfirm && <ConfirmPanel assoc={association.slug} matchId={match.id} />}
        {canAdmin && (
          <MatchAdmin
            assoc={association.slug}
            matchId={match.id}
            venues={venueOptions}
            currentVenueId={match.venue_id}
            currentKickoffLocal={kickoffLocal}
          />
        )}

        {/* timeline */}
        {(events ?? []).length > 0 && (
          <div style={{ marginTop: 26 }}>
            <div style={{ ...eyebrow, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>Timeline</div>
            {(events ?? []).map((e) => (
              <div
                key={e.id}
                className="flex items-center"
                style={{ padding: "11px 2px", borderBottom: `1px solid ${C.lineSoft}`, gap: 11 }}
              >
                <span
                  style={{
                    fontFamily: F.display, fontWeight: 700, fontSize: 13.5, color: C.inkSoft,
                    fontVariantNumeric: "tabular-nums", width: 26, flexShrink: 0,
                  }}
                >
                  {e.minute == null ? <span style={{ color: C.cut }}>–</span> : e.minute + "'"}
                </span>
                {e.type === "goal" || e.type === "own_goal" ? (
                  <GoalDot />
                ) : (
                  <CardChip color={e.type === "red" ? "R" : "Y"} />
                )}
                <span style={{ minWidth: 0 }}>
                  <span
                    style={{
                      fontFamily: F.display, fontWeight: 500, fontSize: 14,
                      fontStyle: e.type === "goal" && !e.player_name ? "italic" : "normal",
                      color: e.type === "goal" && !e.player_name ? C.inkFaint : C.ink,
                    }}
                  >
                    {e.type === "goal"
                      ? e.player_name || "Unknown"
                      : e.type === "own_goal"
                      ? "Own goal"
                      : `${e.player_name ? e.player_name + " · " : ""}${e.type === "red" ? "Red card" : "Yellow card"}`}
                  </span>
                  <span style={{ fontSize: 12, color: C.inkFaint }}> · {teamName(e.team_id)}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        {/* RSVP — scheduled matches only */}
        {match.status === "scheduled" && (
          <RsvpPanel
            assoc={association.slug}
            matchId={match.id}
            mine={mine}
            counts={counts}
            signedIn={!!user}
          />
        )}

        {/* venue */}
        {match.venue && (
          <div style={{ marginTop: 26 }}>
            <VenueCard venue={match.venue} />
          </div>
        )}
      </div>
    </Shell>
  );
}
