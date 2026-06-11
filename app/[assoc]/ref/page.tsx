import Link from "next/link";
import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";
import { PickupButton } from "./pickup";

const TZ = "America/Chicago";
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });

// B7 — referee overview: upcoming matches and who has the whistle.
// Public-read list; pickup/drop are RLS-gated self writes (ra_self).
export default async function RefOverview({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const [{ data: seasons }, { data: leagues }, { data: { user } }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase.from("leagues").select("id,name").eq("association_id", association.id),
    supabase.auth.getUser(),
  ]);
  const leagueName = new Map((leagues ?? []).map((l) => [l.id, l.name]));

  const { data: matches } = await supabase
    .from("matches")
    .select(
      `id, league_id, kickoff_at, status, referee_id,
       home:teams!matches_home_team_id_fkey(name),
       away:teams!matches_away_team_id_fkey(name),
       venue:venues(name),
       assignments:referee_assignments(user_id, status)`
    )
    .in("league_id", (leagues ?? []).map((l) => l.id))
    .eq("status", "scheduled")
    .not("kickoff_at", "is", null)
    .order("kickoff_at")
    .limit(25);

  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;

  let lastDay = "";

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="referee">
      <div className="ccs-up">
        {/* referee hero stripe (§3a) */}
        <div
          aria-hidden
          style={{
            height: 8, borderRadius: 4, marginBottom: 14,
            background: "repeating-linear-gradient(90deg,#FAFAFA 0 9px,#1C1C1C 9px 18px)",
            border: `1px solid ${C.line}`,
          }}
        />
        <div className="flex items-center justify-between">
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 19, color: C.ink }}>
            Referee
          </span>
          {!user && (
            <Link
              href={`/login?next=/${association.slug}/ref`}
              className="ccs-tap"
              style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, textDecoration: "none" }}
            >
              Sign in to pick up games →
            </Link>
          )}
        </div>

        <div style={{ ...eyebrow, marginTop: 18, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
          Upcoming games · {(matches ?? []).length}
        </div>

        {(matches ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "18px 0", textAlign: "center" }}>
            Nothing on the calendar.
          </div>
        ) : (
          (matches ?? []).map((m) => {
            const accepted = (m.assignments ?? []).find((a) => a.status === "accepted");
            const covered = !!m.referee_id || !!accepted;
            const mine = !!user && (m.referee_id === user.id || accepted?.user_id === user.id);
            const day = m.kickoff_at ? fmtDate(m.kickoff_at) : "TBD";
            const showDay = day !== lastDay;
            lastDay = day;
            return (
              <div key={m.id}>
                {showDay && (
                  <div style={{ fontSize: 11, color: C.inkFaint, fontWeight: 600, margin: "14px 0 2px" }}>
                    {day}
                  </div>
                )}
                <div
                  className="flex items-center justify-between"
                  style={{ padding: "11px 2px", borderBottom: `1px solid ${C.lineSoft}`, gap: 12 }}
                >
                  <Link
                    href={`/${association.slug}/ref/match/${m.id}`}
                    className="ccs-tap"
                    style={{ minWidth: 0, textDecoration: "none", display: "block", flex: 1 }}
                  >
                    <span
                      style={{
                        display: "block", fontFamily: F.display, fontWeight: 600, fontSize: 14,
                        color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}
                    >
                      {m.home.name} <span style={{ color: C.inkFaint, fontWeight: 400 }}>v</span> {m.away.name}
                    </span>
                    <span style={{ display: "block", fontSize: 11.5, color: C.inkFaint, marginTop: 2 }}>
                      {m.kickoff_at ? fmtTime(m.kickoff_at) : "TBD"} · {leagueName.get(m.league_id) ?? ""}
                      {m.venue ? ` · ${m.venue.name}` : ""}
                    </span>
                  </Link>
                  {mine ? (
                    <span className="flex items-center" style={{ gap: 8, flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
                          color: C.accent,
                        }}
                      >
                        Yours
                      </span>
                      {user && <PickupButton assoc={association.slug} matchId={m.id} mine />}
                    </span>
                  ) : covered ? (
                    <span
                      style={{
                        flexShrink: 0, fontSize: 10, fontWeight: 700, letterSpacing: 1,
                        textTransform: "uppercase", color: C.inkFaint,
                      }}
                    >
                      Covered
                    </span>
                  ) : user ? (
                    <PickupButton assoc={association.slug} matchId={m.id} mine={false} />
                  ) : (
                    <span
                      style={{
                        flexShrink: 0, fontSize: 10, fontWeight: 700, letterSpacing: 1,
                        textTransform: "uppercase", color: C.draw,
                      }}
                    >
                      Open
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Shell>
  );
}
