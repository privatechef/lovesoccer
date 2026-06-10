import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";
import { LeagueSwitcher } from "./league-switcher";

// Reigning champions per league (site copy; not part of the schema slice).
const CHAMPIONS: Record<string, string> = {
  "over-40-friday": "Swamp Chickens",
  "coed-over-30-thursday": "Grey Iguanas / Lower 90's Kids",
  "competitive-3-wednesday": "Krizevici FC",
};
const PLAYOFF_CUT = 4; // prototype constant

type Standing = {
  league_id: string; team_id: string; name: string;
  played: number; won: number; drawn: number; lost: number;
  gf: number; ga: number; gd: number; pts: number;
};
type MatchRow = {
  home_team_id: string; away_team_id: string; matchweek: number | null;
  status: string; home_score: number | null; away_score: number | null;
};

// Prototype's teamForm over real matches: last 5 finals, oldest→newest.
function teamForm(teamId: string, matches: MatchRow[]): ("W" | "D" | "L")[] {
  return matches
    .filter((m) => m.status === "final" && (m.home_team_id === teamId || m.away_team_id === teamId))
    .sort((a, b) => (a.matchweek ?? 0) - (b.matchweek ?? 0))
    .slice(-5)
    .map((m) => {
      const gf = m.home_team_id === teamId ? m.home_score! : m.away_score!;
      const ga = m.home_team_id === teamId ? m.away_score! : m.home_score!;
      return gf > ga ? "W" : gf < ga ? "L" : "D";
    });
}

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

export default async function TablePage({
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

  const [{ data: season }, { data: standings }, { data: matches }] = await Promise.all([
    selected.season_id
      ? supabase.from("seasons").select("name").eq("id", selected.season_id).single()
      : Promise.resolve({ data: null }),
    supabase.from("v_standings").select("*").eq("league_id", selected.id),
    supabase
      .from("matches")
      .select("home_team_id,away_team_id,matchweek,status,home_score,away_score")
      .eq("league_id", selected.id),
  ]);

  const rows: (Standing & { pos: number })[] = ((standings ?? []) as Standing[])
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.name.localeCompare(b.name))
    .map((r, i) => ({ ...r, pos: i + 1 }));

  const finals = (matches ?? []).filter((m) => m.status === "final");
  const totalRounds = Math.max(...(matches ?? []).map((m) => m.matchweek ?? 0), 0);
  const playedWeeks = finals.map((m) => m.matchweek ?? 0);
  const currentRound = Math.min(playedWeeks.length ? Math.max(...playedWeeks) + 1 : 1, totalRounds);
  const goals = finals.reduce((n, m) => n + (m.home_score ?? 0) + (m.away_score ?? 0), 0);

  const num = { fontVariantNumeric: "tabular-nums", fontWeight: 500 } as const;
  const th = {
    fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", color: C.inkFaint,
    fontWeight: 600, padding: "0 0 12px", textAlign: "center",
  } as const;
  const champions = CHAMPIONS[selected.slug];

  return (
    <Shell name={association.name} season={season?.name ?? ""}>
      <LeagueSwitcher
        leagues={leagues.map((l) => ({ slug: l.slug, name: l.name, teamCount: l.teams.length }))}
        selected={{ slug: selected.slug, name: selected.name }}
        basePath={`/${association.slug}/table`}
      />

      {/* tabs — only Table exists in this slice */}
      <div style={{ display: "flex", gap: 20, marginTop: 18, borderBottom: `1px solid ${C.line}` }}>
        <span
          style={{
            padding: "0 0 10px", fontFamily: F.body, fontWeight: 600, fontSize: 14,
            letterSpacing: 0.2, color: C.ink, borderBottom: `2px solid ${C.ink}`, marginBottom: -1,
          }}
        >
          Table
        </span>
      </div>

      <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 12, letterSpacing: 0.2 }}>
        {season?.name}&nbsp; · &nbsp;Matchweek {currentRound} of {totalRounds}&nbsp; · &nbsp;
        {finals.length} played&nbsp; · &nbsp;{goals} goals
      </div>

      <div style={{ marginTop: 16 }}>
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
              {rows.map((r, i) => {
                const cut = r.pos === PLAYOFF_CUT;
                return (
                  <tr
                    key={r.team_id}
                    className="ccs-row ccs-up"
                    style={{
                      animationDelay: `${i * 30}ms`, borderTop: `1px solid ${C.lineSoft}`,
                      borderBottom: cut ? `1px solid ${C.cut}` : "none",
                    }}
                  >
                    <td
                      style={{
                        padding: "13px 0", ...num, fontWeight: 600,
                        color: r.pos <= PLAYOFF_CUT ? C.ink : C.inkFaint, textAlign: "left",
                        position: "relative",
                      }}
                    >
                      {r.pos}
                    </td>
                    <td style={{ padding: "13px 8px" }}>
                      <span
                        style={{
                          fontFamily: F.display, fontWeight: 500, fontSize: 15, color: C.ink,
                          whiteSpace: "nowrap", borderBottom: `1px solid ${C.line}`,
                        }}
                      >
                        {r.name}
                      </span>
                    </td>
                    <td style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.played}</td>
                    <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.ink }}>{r.won}</td>
                    <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.drawn}</td>
                    <td className="hidden sm:table-cell" style={{ ...num, textAlign: "center", color: C.inkFaint }}>{r.lost}</td>
                    <td className="hidden md:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.gf}</td>
                    <td className="hidden md:table-cell" style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.ga}</td>
                    <td style={{ ...num, textAlign: "center", color: C.inkSoft }}>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
                    <td
                      style={{
                        textAlign: "center", fontFamily: F.display, fontWeight: 800, fontSize: 16,
                        color: C.ink, fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {r.pts}
                    </td>
                    <td className="hidden sm:table-cell">
                      <div className="flex" style={{ gap: 3, justifyContent: "flex-end" }}>
                        {teamForm(r.team_id, (matches ?? []) as MatchRow[]).map((f, j) => (
                          <FormPill key={j} r={f} />
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ fontSize: 11, color: C.inkFaint, marginTop: 14, letterSpacing: 0.3 }}>
            Top {PLAYOFF_CUT} advance to the playoffs{champions ? ` · reigning champions: ${champions}` : ""}
          </div>
        </div>
      </div>
    </Shell>
  );
}
