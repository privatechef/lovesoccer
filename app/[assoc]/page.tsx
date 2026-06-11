import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "./shell";
import { Tabs } from "./tabs";
import { MakeHome } from "./make-home";
import { JoinRequest } from "./join";
import { FreeAgentToggle } from "./free-agent-toggle";
import { RsvpPanel } from "./match/[id]/rsvp";

const TZ = "America/Chicago";
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });

// Prototype HomeView row shape
const rowBtn = {
  width: "100%", borderBottom: `1px solid ${C.line}`, textDecoration: "none",
  display: "block", padding: "15px 0",
} as const;
const rowLabel = { fontSize: 11.5, color: C.inkFaint, fontWeight: 500 } as const;
const rowValue = { fontSize: 15, color: C.ink, fontWeight: 500, fontVariantNumeric: "tabular-nums" } as const;

export default async function AssocHome({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const [{ data: seasons }, { data: { user } }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase.auth.getUser(),
  ]);

  // role-aware home state (II.4)
  let offerHome = false;
  let isMember = false;
  let hasPending = false;
  let isManager = false;
  let isReferee = false;
  let pendingCount = 0;
  let unscoredCount = 0;
  let claimsCount = 0;
  let freeAgentActive = false;
  let myTeam: { id: string; name: string; leagueName: string } | null = null;
  let nextMatch:
    | {
        id: string; kickoff_at: string | null; venueName: string | null;
        home: { id: string; name: string }; away: { id: string; name: string };
      }
    | null = null;
  let rsvpMine: "in" | "maybe" | "out" | null = null;
  let rsvpCounts = { in: 0, maybe: 0, out: 0 };
  let refMine = 0;
  let refOpen = 0;

  if (user) {
    const [{ data: profile }, { data: membership }, { data: myRequest }, { data: grants }] =
      await Promise.all([
        supabase.from("profiles").select("default_association").eq("id", user.id).single(),
        supabase.from("association_members").select("user_id")
          .eq("association_id", association.id).eq("user_id", user.id)
          .eq("status", "active").maybeSingle(),
        supabase.from("membership_requests").select("id")
          .eq("association_id", association.id).eq("player_id", user.id)
          .eq("status", "pending").maybeSingle(),
        supabase.from("role_grants").select("role, scope_type, scope_id").eq("user_id", user.id),
      ]);
    isMember = !!membership;
    hasPending = !!myRequest;
    offerHome = isMember && !profile?.default_association;
    if (isMember) {
      const { data: fa } = await supabase
        .from("free_agents").select("active").eq("user_id", user.id)
        .eq("association_id", association.id).maybeSingle();
      freeAgentActive = !!fa?.active;
    }
    isManager = (grants ?? []).some(
      (g) => g.role === "association_manager" && g.scope_type === "association" && g.scope_id === association.id
    );
    isReferee = (grants ?? []).some(
      (g) => g.role === "referee" && g.scope_type === "association" && g.scope_id === association.id
    );

    const { data: leagues } = await supabase
      .from("leagues").select("id, name").eq("association_id", association.id);
    const leagueIds = (leagues ?? []).map((l) => l.id);
    const leagueName = new Map((leagues ?? []).map((l) => [l.id, l.name]));
    const nowIso = new Date().toISOString();

    // my team: managed via grant, or rostered via team_players.user_id
    const managedIds = (grants ?? [])
      .filter((g) => g.role === "team_manager" && g.scope_type === "team")
      .map((g) => g.scope_id);
    const { data: rostered } = await supabase
      .from("team_players").select("team_id").eq("user_id", user.id);
    const teamIds = [...new Set([...managedIds, ...(rostered ?? []).map((r) => r.team_id)])];
    if (teamIds.length > 0) {
      const { data: team } = await supabase
        .from("teams").select("id, name, league_id")
        .in("id", teamIds).in("league_id", leagueIds).limit(1).maybeSingle();
      if (team) {
        myTeam = { id: team.id, name: team.name, leagueName: leagueName.get(team.league_id) ?? "" };
        const { data: nm } = await supabase
          .from("matches")
          .select(
            `id, kickoff_at,
             home:teams!matches_home_team_id_fkey(id, name),
             away:teams!matches_away_team_id_fkey(id, name),
             venue:venues(name)`
          )
          .or(`home_team_id.eq.${team.id},away_team_id.eq.${team.id}`)
          .eq("status", "scheduled")
          .gte("kickoff_at", nowIso)
          .order("kickoff_at")
          .limit(1)
          .maybeSingle();
        if (nm) {
          nextMatch = {
            id: nm.id, kickoff_at: nm.kickoff_at, venueName: nm.venue?.name ?? null,
            home: nm.home, away: nm.away,
          };
          const { data: rsvps } = await supabase
            .from("rsvps").select("user_id, status").eq("match_id", nm.id);
          for (const r of rsvps ?? []) {
            if (r.status === "in" || r.status === "maybe" || r.status === "out") {
              rsvpCounts[r.status]++;
              if (r.user_id === user.id) rsvpMine = r.status;
            }
          }
        }
      }
    }

    if (isReferee && leagueIds.length > 0) {
      const { data: upcoming } = await supabase
        .from("matches")
        .select("id, referee_id, assignments:referee_assignments(user_id, status)")
        .in("league_id", leagueIds)
        .eq("status", "scheduled")
        .gte("kickoff_at", nowIso);
      for (const m of upcoming ?? []) {
        const accepted = (m.assignments ?? []).find((a) => a.status === "accepted");
        if (m.referee_id === user.id || accepted?.user_id === user.id) refMine++;
        else if (!m.referee_id && !accepted) refOpen++;
      }
    }

    if (isManager) {
      const [{ count: pc }, { count: uc }, { count: cc }] = await Promise.all([
        supabase.from("membership_requests").select("*", { count: "exact", head: true })
          .eq("association_id", association.id).eq("status", "pending"),
        supabase.from("matches").select("*", { count: "exact", head: true })
          .in("league_id", leagueIds).eq("status", "scheduled").lt("kickoff_at", nowIso),
        supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "pending"),
      ]);
      pendingCount = pc ?? 0;
      unscoredCount = uc ?? 0;
      claimsCount = cc ?? 0;
    }
  }

  const opponent =
    nextMatch && myTeam
      ? nextMatch.home.id === myTeam.id
        ? nextMatch.away.name
        : nextMatch.home.name
      : null;

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="player">
      <Tabs slug={association.slug} active="home" />
      <div className="ccs-up" style={{ marginTop: 16 }}>
        {/* my team — identity header (prototype HomeView shape) */}
        {myTeam && (
          <>
            <Link
              href={`/${association.slug}/teams/${myTeam.id}`}
              className="ccs-tap"
              style={{ textDecoration: "none", display: "block" }}
            >
              <div className="flex items-center justify-between" style={{ gap: 10 }}>
                <h2
                  style={{
                    fontFamily: F.display, fontWeight: 700, fontSize: 28, letterSpacing: 0,
                    margin: 0, lineHeight: 1.04, minWidth: 0, color: C.ink,
                  }}
                >
                  {myTeam.name}
                </h2>
                <ChevronRight size={18} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </div>
              <div style={{ marginTop: 7, fontSize: 13, color: C.inkSoft }}>{myTeam.leagueName}</div>
            </Link>

            {nextMatch && (
              <>
                <Link
                  href={`/${association.slug}/match/${nextMatch.id}`}
                  className="ccs-tap"
                  style={{ ...rowBtn, marginTop: 8 }}
                >
                  <div className="flex items-center justify-between">
                    <span style={rowLabel}>Next match</span>
                    <span style={{ fontSize: 11.5, color: C.inkFaint }}>
                      {nextMatch.kickoff_at
                        ? `${fmtDate(nextMatch.kickoff_at)} · ${fmtTime(nextMatch.kickoff_at)}`
                        : "TBD"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between" style={{ marginTop: 7 }}>
                    <span style={rowValue}>
                      vs <span style={{ fontFamily: F.display, fontWeight: 700 }}>{opponent}</span>
                    </span>
                    {nextMatch.venueName && (
                      <span style={{ fontSize: 11.5, color: C.inkFaint }}>{nextMatch.venueName}</span>
                    )}
                  </div>
                </Link>
                <RsvpPanel
                  assoc={association.slug}
                  matchId={nextMatch.id}
                  mine={rsvpMine}
                  counts={rsvpCounts}
                  signedIn
                />
              </>
            )}
          </>
        )}

        {/* referee strip */}
        {isReferee && (
          <Link href={`/${association.slug}/ref`} className="ccs-tap" style={{ ...rowBtn, marginTop: myTeam ? 16 : 0 }}>
            <div className="flex items-center justify-between">
              <span style={rowLabel}>Referee</span>
              <ChevronRight size={15} color={C.inkFaint} />
            </div>
            <div style={{ ...rowValue, marginTop: 7 }}>
              {refMine} of yours upcoming
              <span style={{ color: C.inkFaint }}> · {refOpen} open game{refOpen === 1 ? "" : "s"}</span>
            </div>
          </Link>
        )}

        {/* manager strips */}
        {isManager && (
          <>
            <Link href={`/${association.slug}/admin/requests`} className="ccs-tap" style={rowBtn}>
              <div className="flex items-center justify-between">
                <span style={rowLabel}>Join requests</span>
                <ChevronRight size={15} color={C.inkFaint} />
              </div>
              <div style={{ ...rowValue, marginTop: 7, color: pendingCount > 0 ? C.accent : C.ink }}>
                {pendingCount} pending
              </div>
            </Link>
            <Link href={`/${association.slug}/admin/claims`} className="ccs-tap" style={rowBtn}>
              <div className="flex items-center justify-between">
                <span style={rowLabel}>Claims</span>
                <ChevronRight size={15} color={C.inkFaint} />
              </div>
              <div style={{ ...rowValue, marginTop: 7, color: claimsCount > 0 ? C.accent : C.ink }}>
                {claimsCount} pending
              </div>
            </Link>
            <Link href={`/${association.slug}/fixtures`} className="ccs-tap" style={rowBtn}>
              <div className="flex items-center justify-between">
                <span style={rowLabel}>Results desk</span>
                <ChevronRight size={15} color={C.inkFaint} />
              </div>
              <div style={{ ...rowValue, marginTop: 7 }}>
                {unscoredCount} past match{unscoredCount === 1 ? "" : "es"} without a score
              </div>
            </Link>
            <Link href={`/${association.slug}/admin/venues`} className="ccs-tap" style={rowBtn}>
              <div className="flex items-center justify-between">
                <span style={rowLabel}>Venues</span>
                <ChevronRight size={15} color={C.inkFaint} />
              </div>
            </Link>
          </>
        )}

        {/* anonymous / non-member entry */}
        {!myTeam && !isReferee && !isManager && (
          <Link
            href={`/${association.slug}/table`}
            className="ccs-tap"
            style={{
              display: "block", textAlign: "center", background: C.ink, color: "#fff",
              textDecoration: "none", fontFamily: F.display, fontWeight: 700, fontSize: 14.5,
              padding: "13px 16px", borderRadius: 12,
            }}
          >
            League tables
          </Link>
        )}

        {isMember && (
          <FreeAgentToggle
            assocId={association.id}
            slug={association.slug}
            assocName={association.name}
            active={freeAgentActive}
          />
        )}
        {offerHome && (
          <MakeHome assocId={association.id} slug={association.slug} name={association.name} />
        )}
        {user && !isMember && !hasPending && (
          <JoinRequest assocId={association.id} slug={association.slug} name={association.name} />
        )}
        {user && !isMember && hasPending && (
          <div
            style={{
              marginTop: 14, border: `1px solid ${C.line}`, background: "#FAFAF7",
              borderRadius: 12, padding: "12px 14px", fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5,
            }}
          >
            Request sent — waiting on the association manager.
          </div>
        )}

        <div
          style={{
            marginTop: 14, fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {user ? (
            <span className="flex items-center" style={{ gap: 12 }}>
              <Link href="/account" className="ccs-tap" style={{ color: C.inkSoft, textDecoration: "none" }}>
                Signed in · {user.email}
              </Link>
              <form action="/auth/signout" method="post" style={{ marginLeft: "auto" }}>
                <button
                  type="submit"
                  className="ccs-tap"
                  style={{
                    background: "none", border: "none", cursor: "pointer", padding: 0,
                    fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase",
                    color: C.inkFaint, fontFamily: F.body, fontWeight: 600,
                  }}
                >
                  Sign out
                </button>
              </form>
            </span>
          ) : (
            <Link href={`/login?next=/${association.slug}`} className="ccs-tap"
              style={{ color: C.inkSoft, textDecoration: "none" }}>
              Sign in →
            </Link>
          )}
        </div>
      </div>
    </Shell>
  );
}
