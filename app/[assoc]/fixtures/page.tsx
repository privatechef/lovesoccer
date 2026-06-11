import Link from "next/link";
import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";
import { Tabs } from "../tabs";
import { LeagueSwitcher } from "../league-switcher";

const TZ = "America/Chicago";
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: TZ });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });

type MatchRow = {
  id: string; matchweek: number | null; kickoff_at: string | null; status: string;
  home_score: number | null; away_score: number | null;
  home: { id: string; name: string }; away: { id: string; name: string };
  venue: { name: string } | null;
};

// Prototype FixtureRow, read-only: tap opens the match page instead of inline editing.
function FixtureRow({ f, slug }: { f: MatchRow; slug: string }) {
  const nameStyle = {
    fontFamily: F.display, fontSize: 15, fontWeight: 500, color: C.ink,
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  } as const;
  const bigNum = {
    fontFamily: F.display, fontWeight: 800, fontSize: 19, color: C.ink,
    fontVariantNumeric: "tabular-nums",
  } as const;
  const played = f.status === "final" && f.home_score != null && f.away_score != null;
  return (
    <Link
      href={`/${slug}/match/${f.id}`}
      className="ccs-row"
      style={{
        display: "block", padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}`,
        cursor: "pointer", textDecoration: "none", color: C.ink,
      }}
    >
      <div className="flex items-center" style={{ gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0, textAlign: "right", ...nameStyle }}>{f.home.name}</div>
        <div style={{ minWidth: 64, display: "flex", justifyContent: "center" }}>
          {played ? (
            <span className="ccs-score flex items-center" style={{ gap: 7, color: C.ink }}>
              <span style={bigNum}>{f.home_score}</span>
              <span style={{ color: C.inkFaint, fontSize: 12 }}>–</span>
              <span style={bigNum}>{f.away_score}</span>
            </span>
          ) : f.status === "postponed" ? (
            <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 13, color: C.inkFaint, whiteSpace: "nowrap" }}>
              PPD
            </span>
          ) : (
            <span
              className="ccs-time"
              style={{
                fontFamily: F.body, fontWeight: 600, fontSize: 13, color: C.inkSoft,
                fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
              }}
            >
              {f.kickoff_at ? fmtTime(f.kickoff_at) : "TBD"}
            </span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0, textAlign: "left", ...nameStyle }}>{f.away.name}</div>
      </div>
      {f.venue && (
        <div style={{ textAlign: "center", marginTop: 4 }}>
          <span style={{ fontSize: 11, color: C.inkFaint }}>{f.venue.name}</span>
        </div>
      )}
    </Link>
  );
}

export default async function FixturesPage({
  params,
  searchParams,
}: {
  params: Promise<{ assoc: string }>;
  searchParams: Promise<{ league?: string }>;
}) {
  const { assoc } = await params;
  const { league: leagueParam } = await searchParams;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: leagues } = await supabase
    .from("leagues")
    .select("id,name,slug,season_id,teams(id)")
    .eq("association_id", association.id)
    .order("name");
  if (!leagues || leagues.length === 0) notFound();
  const selected = leagues.find((l) => l.slug === leagueParam) ?? leagues[0];

  const [{ data: season }, { data: matches }] = await Promise.all([
    selected.season_id
      ? supabase.from("seasons").select("name").eq("id", selected.season_id).single()
      : Promise.resolve({ data: null }),
    supabase
      .from("matches")
      .select(
        `id, matchweek, kickoff_at, status, home_score, away_score,
         home:teams!matches_home_team_id_fkey(id,name),
         away:teams!matches_away_team_id_fkey(id,name),
         venue:venues(name)`
      )
      .eq("league_id", selected.id)
      .order("matchweek")
      .order("kickoff_at"),
  ]);

  const rows = (matches ?? []) as MatchRow[];
  const finals = rows.filter((m) => m.status === "final");
  const totalRounds = Math.max(...rows.map((m) => m.matchweek ?? 0), 0);
  const playedWeeks = finals.map((m) => m.matchweek ?? 0);
  const currentRound = Math.min(playedWeeks.length ? Math.max(...playedWeeks) + 1 : 1, totalRounds);
  const goals = finals.reduce((n, m) => n + (m.home_score ?? 0) + (m.away_score ?? 0), 0);

  const byRound = new Map<number, MatchRow[]>();
  for (const m of rows) {
    const r = m.matchweek ?? 0;
    if (!byRound.has(r)) byRound.set(r, []);
    byRound.get(r)!.push(m);
  }
  const rounds = [...byRound.entries()].sort((a, b) => a[0] - b[0]);

  return (
    <Shell name={association.name} season={season?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="player">
      <LeagueSwitcher
        leagues={leagues.map((l) => ({ slug: l.slug, name: l.name, teamCount: l.teams.length }))}
        selected={{ slug: selected.slug, name: selected.name }}
        basePath={`/${association.slug}/fixtures`}
      />
      <Tabs slug={association.slug} active="fixtures" league={selected.slug} />

      <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 12, letterSpacing: 0.2 }}>
        {season?.name}&nbsp; · &nbsp;Matchweek {currentRound} of {totalRounds}&nbsp; · &nbsp;
        {finals.length} played&nbsp; · &nbsp;{goals} goals
      </div>

      <div className="flex" style={{ flexDirection: "column", gap: 26, marginTop: 16 }}>
        {rounds.map(([round, fx], ri) => {
          const isCurrent = round === currentRound;
          const date = fx.find((f) => f.kickoff_at)?.kickoff_at;
          return (
            <div key={round} className="ccs-up" style={{ animationDelay: `${ri * 36}ms` }}>
              <div
                className="flex items-baseline gap-2"
                style={{ marginBottom: 4, paddingBottom: 10, borderBottom: `1px solid ${C.line}` }}
              >
                <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14, color: C.ink }}>
                  Matchweek {round}
                </span>
                {date && <span style={{ fontSize: 12, color: C.inkFaint }}>{fmtDate(date)}</span>}
                {isCurrent && (
                  <span
                    style={{
                      fontSize: 9.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
                      color: C.accent, marginLeft: "auto",
                    }}
                  >
                    This week
                  </span>
                )}
              </div>
              {fx.map((f) => (
                <FixtureRow key={f.id} f={f} slug={association.slug} />
              ))}
            </div>
          );
        })}
      </div>
      <p style={{ color: C.inkFaint, fontSize: 12, marginTop: 26, lineHeight: 1.6 }}>
        Tap a match to open the report.
      </p>
    </Shell>
  );
}
