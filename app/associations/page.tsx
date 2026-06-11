import Link from "next/link";
import Image from "next/image";
import "../home.css";
import { createClient } from "@/lib/supabase/server";


const PATCHES: Record<string, { src: string; w: number; h: number }> = {
  css: { src: "/home/img-18.png", w: 460, h: 460 },
  mpsl: { src: "/home/img-19.png", w: 300, h: 300 },
  amsa: { src: "/home/img-20.png", w: 300, h: 300 },
};
const LOCATIONS: Record<string, string> = { css: "New Orleans, Louisiana" };

// The association directory — live data for real associations; the two
// "joining soon" cards from the homepage draft are kept as aspiration, clearly tagged.
export default async function AssociationsPage() {
  const supabase = await createClient();
  const { data: associations } = await supabase
    .from("associations").select("id, slug, name").order("created_at");

  const cards = await Promise.all(
    (associations ?? []).map(async (a) => {
      const { data: leagues } = await supabase
        .from("leagues").select("id, teams(id)").eq("association_id", a.id);
      const leagueIds = (leagues ?? []).map((l) => l.id);
      const teamCount = (leagues ?? []).reduce((n, l) => n + l.teams.length, 0);
      const { data: finals } = leagueIds.length
        ? await supabase.from("matches").select("home_score, away_score")
            .in("league_id", leagueIds).eq("status", "final")
        : { data: [] as { home_score: number | null; away_score: number | null }[] };
      const goals = (finals ?? []).reduce((n, m) => n + (m.home_score ?? 0) + (m.away_score ?? 0), 0);
      return { ...a, teamCount, goals };
    })
  );

  return (
    <div className="ls-home" style={{ minHeight: "100vh", background: "var(--navy)" }}>
      <section className="section assoc grain" style={{ minHeight: "100vh" }}>
        <div className="wrap">
          <Link
            href="/"
            style={{
              fontFamily: "var(--mono)", fontSize: 12, letterSpacing: ".14em",
              textTransform: "uppercase", color: "var(--bluemist)",
            }}
          >
            ← LoveSoccer
          </Link>
          <div className="section-head" style={{ marginTop: 26 }}>
            <span className="eyebrow">Find your league</span>
            <h2 className="display">Every league, its own world.</h2>
            <p>Pick yours — tables, fixtures, and match nights are public. Sign in when you&rsquo;re ready to play.</p>
          </div>
          <div className="assoc-grid">
            {cards.map((a) => (
              <Link key={a.id} href={`/${a.slug}`} className="league first in">
                {PATCHES[a.slug] && (
                  <Image className="crestpatch" src={PATCHES[a.slug].src} width={PATCHES[a.slug].w} height={PATCHES[a.slug].h} alt={`${a.name} crest`} placeholder="empty" />
                )}
                <h3>{a.name}</h3>
                <div className="loc">{LOCATIONS[a.slug] ?? ""}</div>
                <div className="url">lovesoccer.app/{a.slug}</div>
                <span className="tag">
                  {a.teamCount} teams · {a.goals} goals this season
                </span>
              </Link>
            ))}
            <div className="league in">
              <Image className="crestpatch" src="/home/img-19.png" width={300} height={300} alt="Monterey Peninsula Soccer League crest" placeholder="empty" />
              <h3>Monterey Peninsula</h3>
              <div className="loc">Monterey, California</div>
              <div className="url">lovesoccer.app/mpsl</div>
              <span className="tag">Joining soon</span>
            </div>
            <div className="league in">
              <Image className="crestpatch" src="/home/img-20.png" width={300} height={300} alt="Austin Men's Soccer Association crest" placeholder="empty" />
              <h3>Austin Men&rsquo;s</h3>
              <div className="loc">Austin, Texas</div>
              <div className="url">lovesoccer.app/amsa</div>
              <span className="tag">Joining soon</span>
            </div>
          </div>
          <div className="plus" style={{ marginTop: 28 }}>
            + your league here —{" "}
            <a href="mailto:martin@lovesoccer.app?subject=Start%20my%20league%20on%20LoveSoccer" style={{ color: "var(--goldsoft)" }}>
              start one →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
