import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { RosterManager } from "./roster-manager";
import { ClaimTeam } from "./claim";
import { TeamChat } from "./chat";

const TZ = "America/Chicago";
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ });
const ordinal = (n: number) =>
  `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : Math.min(n % 10, 4) % 4] ?? "th"}`;

function FormPill({ r }: { r: "W" | "D" | "L" }) {
  const s = {
    W: { background: C.win, color: "#fff" },
    D: { background: C.draw, color: "#fff" },
    L: { background: C.loss, color: "#fff" },
  } as const;
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: 17, height: 17, borderRadius: 3, fontSize: 10, fontWeight: 700,
        fontFamily: F.body, letterSpacing: 0, ...s[r],
      }}
    >
      {r}
    </span>
  );
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ assoc: string; teamId: string }>;
}) {
  const { assoc, teamId } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: team } = await supabase
    .from("teams")
    .select("id, name, league:leagues!inner(id, name, slug, association_id, season:seasons(name))")
    .eq("id", teamId)
    .single();
  if (!team || team.league.association_id !== association.id) notFound();

  const [{ data: standings }, { data: matches }, { data: roster }, { data: { user } }] =
    await Promise.all([
      supabase.from("v_standings").select("*").eq("league_id", team.league.id),
      supabase
        .from("matches")
        .select(
          `id, matchweek, kickoff_at, status, home_score, away_score, home_team_id, away_team_id,
           home:teams!matches_home_team_id_fkey(name), away:teams!matches_away_team_id_fkey(name)`
        )
        .or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`)
        .order("matchweek"),
      supabase.from("team_players").select("id, display_name").eq("team_id", team.id).order("display_name"),
      supabase.auth.getUser(),
    ]);

  // position in the league
  const rows = (standings ?? []).sort(
    (a, b) =>
      (b.pts ?? 0) - (a.pts ?? 0) ||
      (b.gd ?? 0) - (a.gd ?? 0) ||
      (b.gf ?? 0) - (a.gf ?? 0) ||
      (a.name ?? "").localeCompare(b.name ?? "")
  );
  const pos = rows.findIndex((r) => r.team_id === team.id) + 1;
  const myRow = rows[pos - 1];

  const finals = (matches ?? []).filter(
    (m) => m.status === "final" && m.home_score != null && m.away_score != null
  );
  const form = finals.slice(-5).map((m) => {
    const gf = m.home_team_id === team.id ? m.home_score! : m.away_score!;
    const ga = m.home_team_id === team.id ? m.away_score! : m.home_score!;
    return gf > ga ? "W" : gf < ga ? "L" : "D";
  }) as ("W" | "D" | "L")[];
  const recent = [...finals].reverse().slice(0, 5);
  const next = (matches ?? []).find((m) => m.status === "scheduled");

  // manager? (cosmetic — RLS enforces)
  let canManage = false;
  let offerClaim = false;
  let hasPendingClaim = false;
  let isMember = false;
  let myName = "Member";
  if (user) {
    const [{ data: grants }, { data: anyManager }, { data: myClaim }, { data: membership }] =
      await Promise.all([
        supabase.from("role_grants").select("role, scope_type, scope_id").eq("user_id", user.id),
        supabase.from("role_grants").select("id").eq("role", "team_manager")
          .eq("scope_type", "team").eq("scope_id", team.id).limit(1).maybeSingle(),
        supabase.from("claims").select("id, status").eq("claimant_id", user.id)
          .eq("scope_type", "team").eq("scope_id", team.id).eq("status", "pending").maybeSingle(),
        supabase.from("association_members").select("user_id")
          .eq("association_id", association.id).eq("user_id", user.id)
          .eq("status", "active").maybeSingle(),
      ]);
    canManage = (grants ?? []).some(
      (g) =>
        (g.role === "team_manager" && g.scope_type === "team" && g.scope_id === team.id) ||
        (g.role === "league_manager" && g.scope_type === "league" && g.scope_id === team.league.id) ||
        (g.role === "association_manager" && g.scope_type === "association" && g.scope_id === association.id)
    );
    // milestone 5: claimable when the team has no manager and I'm a member without a pending claim
    hasPendingClaim = !!myClaim;
    isMember = !!membership;
    offerClaim = !anyManager && !myClaim && isMember && !canManage;
    const { data: me } = await supabase.from("profiles").select("name").eq("id", user.id).single();
    if (me?.name) myName = me.name;
  }

  // milestone 8: chat (members only — RLS also enforces) + captain badges
  const { data: chatMessages } = isMember
    ? await supabase
        .from("messages")
        .select("id, body, created_at, author_name")
        .eq("team_id", team.id)
        .order("created_at", { ascending: true })
        .limit(100)
    : { data: null };
  const { data: captainGrants } = await supabase
    .from("role_grants").select("user_id").eq("role", "captain")
    .eq("scope_type", "team").eq("scope_id", team.id);
  const captainCount = (captainGrants ?? []).length;

  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;

  return (
    <Shell name={association.name} season={team.league.season?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="player">
      <div className="ccs-up">
        <Link
          href={`/${association.slug}/table?league=${team.league.slug}`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Table
        </Link>

        {/* identity — prototype HomeView header shape */}
        <h2
          style={{
            fontFamily: F.display, fontWeight: 700, fontSize: 28, letterSpacing: 0,
            margin: "16px 0 0", lineHeight: 1.04,
          }}
        >
          {team.name}
        </h2>
        <div className="flex items-center justify-between" style={{ marginTop: 7, gap: 10 }}>
          <span style={{ fontSize: 13, color: C.inkSoft, minWidth: 0 }}>
            {team.league.name}
            {pos > 0 ? ` · ${ordinal(pos)} of ${rows.length}` : ""}
            {myRow ? ` · ${myRow.pts} pts` : ""}
          </span>
          {form.length > 0 && (
            <div className="flex" style={{ gap: 3, flexShrink: 0 }}>
              {form.map((r, j) => (
                <FormPill key={j} r={r} />
              ))}
            </div>
          )}
        </div>

        {/* milestone 5 — claim a manager-less team */}
        {offerClaim && <ClaimTeam assoc={association.slug} teamId={team.id} teamName={team.name} />}
        {hasPendingClaim && (
          <div
            style={{
              marginTop: 18, border: `1px solid ${C.line}`, background: "#FAFAF7",
              borderRadius: 14, padding: "12px 15px", fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5,
            }}
          >
            Claim filed — the association is reviewing it.
          </div>
        )}

        {/* next match */}
        {next && (
          <Link
            href={`/${association.slug}/match/${next.id}`}
            className="ccs-tap flex items-center justify-between"
            style={{
              marginTop: 18, border: `1px solid ${C.line}`, background: "#FAFAF7",
              borderRadius: 12, padding: "12px 14px", textDecoration: "none", gap: 10,
            }}
          >
            <span style={{ fontSize: 12.5, color: C.inkSoft, minWidth: 0 }}>
              Next: <span style={{ fontFamily: F.display, fontWeight: 700, color: C.ink }}>
                {next.home_team_id === team.id ? next.away.name : next.home.name}
              </span>{" "}
              {next.home_team_id === team.id ? "(H)" : "(A)"}
            </span>
            <span style={{ fontSize: 11.5, color: C.inkFaint, flexShrink: 0 }}>
              {next.kickoff_at ? fmtDate(next.kickoff_at) : "TBD"}
            </span>
          </Link>
        )}

        {/* results */}
        <div style={{ ...eyebrow, marginTop: 26, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
          Results
        </div>
        {recent.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "14px 0", textAlign: "center" }}>
            No results yet.
          </div>
        ) : (
          recent.map((m) => {
            const home = m.home_team_id === team.id;
            const gf = home ? m.home_score! : m.away_score!;
            const ga = home ? m.away_score! : m.home_score!;
            const res = gf > ga ? "W" : gf < ga ? "L" : "D";
            return (
              <Link
                key={m.id}
                href={`/${association.slug}/match/${m.id}`}
                className="ccs-row flex items-center justify-between"
                style={{
                  padding: "11px 2px", borderBottom: `1px solid ${C.lineSoft}`,
                  textDecoration: "none", gap: 10,
                }}
              >
                <span className="flex items-center" style={{ gap: 10, minWidth: 0 }}>
                  <FormPill r={res} />
                  <span
                    style={{
                      fontFamily: F.display, fontWeight: 500, fontSize: 14, color: C.ink,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}
                  >
                    {home ? "vs" : "at"} {home ? m.away.name : m.home.name}
                  </span>
                </span>
                <span
                  style={{
                    fontFamily: F.display, fontWeight: 800, fontSize: 15, color: C.ink,
                    fontVariantNumeric: "tabular-nums", flexShrink: 0,
                  }}
                >
                  {gf}–{ga}
                </span>
              </Link>
            );
          })
        )}

        {/* roster */}
        <div style={{ ...eyebrow, marginTop: 26, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
          Roster · {(roster ?? []).length}
          {captainCount > 0 ? ` · ${captainCount} captain${captainCount === 1 ? "" : "s"}` : ""}
        </div>
        {canManage ? (
          <RosterManager assoc={association.slug} teamId={team.id} players={roster ?? []} />
        ) : (roster ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "14px 0", textAlign: "center" }}>
            No roster published yet.
          </div>
        ) : (
          (roster ?? []).map((p) => (
            <div
              key={p.id}
              style={{ padding: "10px 2px", borderBottom: `1px solid ${C.lineSoft}` }}
            >
              <span style={{ fontFamily: F.display, fontWeight: 500, fontSize: 14.5, color: C.ink }}>
                {p.display_name}
              </span>
            </div>
          ))
        )}

        {/* team chat — members only (milestone 8) */}
        {isMember && (
          <>
            <div style={{ ...eyebrow, marginTop: 26, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
              Team chat
            </div>
            <TeamChat
              assoc={association.slug}
              teamId={team.id}
              messages={(chatMessages ?? []).map((m) => ({
                id: m.id, body: m.body, created_at: m.created_at ?? "",
                author: m.author_name || "Member",
              }))}
              myName={myName}
            />
          </>
        )}
      </div>
    </Shell>
  );
}
