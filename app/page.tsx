import Link from "next/link";
import Image from "next/image";
import "./home.css";
import { HomeFx } from "./home-fx";


// Marketing homepage — ported verbatim from design/lovesoccer-home.html
// (DESIGN_NOTES rules: images extracted to /public, two registers kept apart).
const Ribbon = ({ onNavy = false }: { onNavy?: boolean }) => (
  <div className={`ribbon${onNavy ? " onnavy" : ""} reveal`} aria-hidden="true">
    <i className="n" /><i className="y" /><i className="r" />
  </div>
);

const CrestSymbol = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <symbol id="crest" viewBox="0 0 120 140">
        <path d="M12 14 Q12 7 19 7 L101 7 Q108 7 108 14 L108 74 Q108 104 60 132 Q12 104 12 74 Z" fill="#F5EDDA" stroke="#142139" strokeWidth="5" />
        <path d="M12 14 Q12 7 19 7 L101 7 Q108 7 108 14 L108 30 L12 30 Z" fill="#142139" />
        <text x="60" y="25" fontFamily="var(--display)" fontWeight="800" fontSize="13" fill="#F5EDDA" textAnchor="middle" letterSpacing="2">LOVE</text>
        <rect x="12" y="62" width="96" height="9" fill="#C9962E" />
        <circle cx="60" cy="67" r="18" fill="#F5EDDA" stroke="#142139" strokeWidth="3" />
        <path transform="translate(60,66) scale(1.05)" d="M0,4 C0,-3 -10,-6.5 -10,1.5 C-10,8.5 0,13 0,13 C0,13 10,8.5 10,1.5 C10,-6.5 0,-3 0,4 Z" fill="#D6432B" />
        <text x="60" y="113" fontFamily="var(--display)" fontWeight="800" fontSize="11" fill="#142139" textAnchor="middle" letterSpacing="1.5">SOCCER</text>
      </symbol>
    </defs>
  </svg>
);

export default function Home() {
  return (
    <div className="ls-home" id="top">
      <HomeFx />
      <CrestSymbol />

      {/* NAV */}
      <nav className="nav" id="ls-nav">
        <div className="nav-in">
          <a className="brand" href="#top"><svg className="mk"><use href="#crest" /></svg>LoveSoccer</a>
          <div className="nav-links">
            <a href="#leagues">Leagues</a>
            <a href="#features">The app</a>
            <a href="#organizers">For organizers</a>
            <Link href="/login">Sign in</Link>
            <a className="btn btn-gold" href="#start">Run your league</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero grain">
        <div className="sun" aria-hidden="true" />
        <div className="glow" aria-hidden="true" />
        <div className="hero-in">
          <Image className="crest reveal" src="/home/img-00.jpg" width={460} height={460} alt="LoveSoccer — We Love Soccer crest" priority placeholder="empty" />
          <span className="eyebrow reveal">The beautiful game</span>
          <h1 className="display reveal">We all fell for the <em>same</em> game.</h1>
          <p className="lead reveal">
            LoveSoccer is the home for the leagues we play after work, on the weekend, for nothing
            but the love of it. Your table, your fixtures, your squad — all in one place, so the
            only thing left to think about is the next match.
          </p>
          <div className="hero-cta reveal">
            <Link className="btn btn-gold" href="/associations">Find your league <span className="arr">→</span></Link>
            <a className="btn btn-line" href="#start" style={{ color: "var(--cream)" }}>Run your league</a>
          </div>
          <Ribbon onNavy />
        </div>
        <span className="scrollcue" aria-hidden="true">Kickoff ↓</span>
      </header>

      {/* MANIFESTO */}
      <section className="manifesto grain">
        <div className="wrap">
          <span className="eyebrow reveal">Why we built this</span>
          <Ribbon />
          <p className="reveal">Somewhere tonight, under one floodlight, twenty-two people who did this all week for free are about to play like it&rsquo;s <em>everything.</em></p>
          <p className="reveal">Different cities, different accents, different leagues — the same ache to lace up, the same walk to the pitch, the same feeling when the ball finally rolls.</p>
          <p className="reveal">That&rsquo;s the part no spreadsheet ever held. So we made a home for it.</p>
          <div className="sig reveal">— made by players, for players</div>
        </div>
      </section>

      {/* BAND 1 */}
      <section className="band reveal">
        <div className="ph" style={{ backgroundImage: "linear-gradient(180deg, rgba(13,18,29,.06), rgba(13,18,29,.74)), url('/home/img-01.jpg')", backgroundSize: "cover", backgroundPosition: "center 38%" }} />
        <div className="wrap">
          <blockquote>The pros have a hundred apps. The rest of us had a group chat and a guy who keeps the table in his head.</blockquote>
          <cite>LoveSoccer · for everyone else</cite>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" id="features">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">A home for your league</span>
            <h2 className="display">Everything a season needs. Nothing it doesn&rsquo;t.</h2>
            <p>Built around the real rhythm of amateur football: who&rsquo;s playing, where, who&rsquo;s reffing, and what the table says on Monday morning.</p>
            <div className="ribbon" aria-hidden="true"><i className="n" /><i className="y" /><i className="r" /></div>
          </div>

          <div className="features">
            <div className="card reveal"><div className="card-body">
              <span className="k">The table</span><h3>It keeps itself.</h3>
              <p>Enter a result and the standings move — points, goal difference, form, all of it. No more screenshots of a notebook.</p>
              <div className="demo"><div className="mini" aria-hidden="true">
                <div className="mini-h">Friday Over 40 · Live</div>
                <div className="row"><span><span className="pos">1</span><Image className="tcrest" src="/home/img-02.png" width={250} height={250} alt="" placeholder="empty" /><span className="nm lead">Swamp Chickens</span></span><span className="pts">24</span></div>
                <div className="row"><span><span className="pos">2</span><Image className="tcrest" src="/home/img-03.png" width={250} height={250} alt="" placeholder="empty" /><span className="nm">Jerusalem FC</span></span><span className="pts">21</span></div>
                <div className="row"><span><span className="pos">3</span><Image className="tcrest" src="/home/img-04.png" width={250} height={250} alt="" placeholder="empty" /><span className="nm">Montagua FC</span></span><span className="pts">19</span></div>
              </div></div>
            </div></div>

            <div className="card reveal"><div className="card-body">
              <span className="k">Who&rsquo;s in</span><h3>The Thursday text, solved.</h3>
              <p>Everyone taps in, maybe, or out. The manager sees a real squad days before kickoff — not at 8pm the night before.</p>
              <div className="demo"><div className="mini" aria-hidden="true">
                <div className="mini-h">This week · 9 in · 2 maybe</div>
                <div className="avail">
                  <span className="pip in">✓</span><span className="pip in">✓</span><span className="pip in">✓</span><span className="pip in">✓</span>
                  <span className="pip in">✓</span><span className="pip maybe">?</span><span className="pip in">✓</span><span className="pip out">–</span>
                  <span className="pip in">✓</span><span className="pip maybe">?</span><span className="pip in">✓</span>
                </div>
              </div></div>
            </div></div>

            <div className="card reveal"><div className="card-body">
              <span className="k">Referees</span><h3>Whistles, sorted.</h3>
              <p>Open games, assignments you accept, a clean match console, and pay tracked to the dollar. Built with refs, not around them.</p>
              <div className="demo"><span className="refpill" aria-hidden="true"><span className="dot" />Needs a referee · Fri 7:00 · $25</span></div>
            </div></div>

            <div className="card reveal"><div className="card-body">
              <span className="k">Your team</span><h3>Every club, a home.</h3>
              <p>Roster, results, history, and honours — the embroidered-patch kind. A place the season actually adds up to something.</p>
              <div className="demo"><div className="clubwall" aria-hidden="true">
                <Image src="/home/img-05.png" width={250} height={250} alt="" placeholder="empty" /><Image src="/home/img-06.png" width={250} height={250} alt="" placeholder="empty" /><Image src="/home/img-07.png" width={250} height={250} alt="" placeholder="empty" /><Image src="/home/img-08.png" width={250} height={250} alt="" placeholder="empty" /><Image src="/home/img-09.png" width={250} height={250} alt="" placeholder="empty" />
              </div></div>
            </div></div>
          </div>
        </div>
      </section>

      {/* APP SHOWCASE */}
      <section className="section showcase">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Inside the app</span>
            <h2 className="display">Precise. Quick. Quietly beautiful.</h2>
            <p>The same screens your players, referees, and organizers open every week — built like a precision instrument, not a form to fill in.</p>
          </div>
          <div className="phones">
            <figure className="reveal"><Image src="/home/img-10.png" width={480} height={1006} alt="LoveSoccer home screen" placeholder="empty" /><figcaption>Your matchday home</figcaption></figure>
            <figure className="reveal lift"><Image src="/home/img-11.png" width={480} height={951} alt="LoveSoccer league table" placeholder="empty" /><figcaption>The table, always live</figcaption></figure>
            <figure className="reveal"><Image src="/home/img-12.png" width={480} height={981} alt="LoveSoccer player profile" placeholder="empty" /><figcaption>Your player card</figcaption></figure>
          </div>
        </div>
      </section>

      {/* BAND 2 */}
      <section className="band reveal" style={{ minHeight: "54vh" }}>
        <div className="ph" style={{ backgroundImage: "linear-gradient(180deg, rgba(13,18,29,.04), rgba(13,18,29,.72)), url('/home/img-13.jpg')", backgroundSize: "cover", backgroundPosition: "center 30%" }} />
        <div className="wrap"><blockquote>You never really stop playing. You just find the next pitch.</blockquote></div>
      </section>

      {/* MOMENTS */}
      <section className="section moments">
        <div className="wrap">
          <div className="section-head reveal" style={{ margin: "0 auto 46px", textAlign: "center" }}>
            <span className="eyebrow" style={{ color: "var(--gold)" }}>The beautiful game</span>
            <h2 className="display">Ninety minutes that feel like the whole week.</h2>
          </div>
          <div className="mgrid">
            <figure className="reveal"><div className="mimg" style={{ backgroundImage: "url('/home/img-14.jpg')", backgroundPosition: "center 20%" }} /><figcaption>Full time, under the lights.</figcaption></figure>
            <figure className="reveal"><div className="mimg" style={{ backgroundImage: "url('/home/img-15.jpg')" }} /><figcaption>Before kickoff, every week.</figcaption></figure>
            <figure className="reveal"><div className="mimg" style={{ backgroundImage: "url('/home/img-16.jpg')" }} /><figcaption>The whistle that keeps it fair.</figcaption></figure>
          </div>
        </div>
      </section>

      {/* NEW ORLEANS LEAD-IN */}
      <section className="nolaband reveal">
        <div className="ph" style={{ backgroundImage: "url('/home/img-17.jpg')" }} />
        <div className="scrim" />
        <div className="wrap">
          <span className="eyebrow">Where it starts</span>
          <h2>New Orleans was first. Your city could be next.</h2>
        </div>
      </section>

      {/* ASSOCIATIONS */}
      <section className="section assoc grain" id="leagues">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Leagues that call it home</span>
            <h2 className="display">One platform. Every league its own world.</h2>
            <p>Each association lives at its own address on LoveSoccer, with its own name, crest, and colours. Here&rsquo;s where it starts.</p>
          </div>
          <div className="assoc-grid">
            <Link href="/css" className="league first reveal">
              <Image className="crestpatch" src="/home/img-18.png" width={460} height={460} alt="Crescent City Soccer crest" placeholder="empty" />
              <h3>Crescent City Soccer</h3>
              <div className="loc">New Orleans, Louisiana</div>
              <div className="url">lovesoccer.app/css</div>
              <span className="tag">★ The first league on LoveSoccer</span>
            </Link>
            <div className="league reveal">
              <Image className="crestpatch" src="/home/img-19.png" width={300} height={300} alt="Monterey Peninsula Soccer League crest" placeholder="empty" />
              <h3>Monterey Peninsula</h3>
              <div className="loc">Monterey, California</div>
              <div className="url">lovesoccer.app/mpsl</div>
              <span className="tag">Joining soon</span>
            </div>
            <div className="league reveal">
              <Image className="crestpatch" src="/home/img-20.png" width={300} height={300} alt="Austin Men's Soccer Association crest" placeholder="empty" />
              <h3>Austin Men&rsquo;s</h3>
              <div className="loc">Austin, Texas</div>
              <div className="url">lovesoccer.app/amsa</div>
              <span className="tag">Joining soon</span>
            </div>
          </div>
          <div className="plus reveal">+ your league here — <a href="#start" style={{ color: "var(--goldsoft)" }}>start one →</a></div>
          <Ribbon onNavy />
        </div>
      </section>

      {/* ORGANIZERS */}
      <section className="section org" id="organizers">
        <div className="wrap"><div className="inner">
          <div className="reveal">
            <div className="section-head">
              <span className="eyebrow">For organizers</span>
              <h2 className="display">Run your league like it deserves.</h2>
              <p>You hold the whole thing together every week. LoveSoccer gives you the tool that finally matches the effort.</p>
            </div>
            <ul>
              <li><span className="tick">✓</span><span>Your own address — <b style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 15 }}>lovesoccer.app/yourleague</b> — with your name and crest.</span></li>
              <li><span className="tick">✓</span><span>Results that stick, a table that&rsquo;s always right, fixtures everyone can find.</span></li>
              <li><span className="tick">✓</span><span>Referees, assignments, and match pay handled in one place.</span></li>
              <li><span className="tick">✓</span><span>Players, captains, and managers each see exactly what they need.</span></li>
            </ul>
          </div>
          <div className="panel reveal" id="start">
            <div className="ribbon" aria-hidden="true"><i className="n" style={{ background: "var(--gold)" }} /><i className="y" style={{ background: "var(--goldsoft)" }} /><i className="r" /></div>
            <div className="pad">
              <div className="lockup">lovesoccer.app / <b>your-league</b></div>
              <div className="big">Start your association.</div>
              <div className="sub">Tell us about your league and we&rsquo;ll set up your home on LoveSoccer — your divisions, your teams, your first season, ready to play.</div>
              <a className="btn btn-gold" href="mailto:martin@lovesoccer.app?subject=Start%20my%20league%20on%20LoveSoccer" style={{ width: "100%", justifyContent: "center" }}>Start your league <span className="arr">→</span></a>
            </div>
          </div>
        </div></div>
      </section>

      {/* CLOSING */}
      <section className="closing grain">
        <div className="sun" aria-hidden="true" />
        <div className="closing-in wrap">
          <h2 className="display reveal">The season&rsquo;s already<br />starting <em>somewhere.</em></h2>
          <Ribbon onNavy />
          <div className="hero-cta reveal" style={{ justifyContent: "center" }}>
            <Link className="btn btn-gold" href="/associations">Find your league <span className="arr">→</span></Link>
            <a className="btn btn-line" href="#start" style={{ color: "var(--cream)" }}>Bring yours home</a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="wrap foot-in">
          <div>
            <div className="brand" style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg style={{ width: 24, height: 28 }}><use href="#crest" /></svg>LoveSoccer
            </div>
            <div>The beautiful game, at home.</div>
          </div>
          <div className="foot-links">
            <div className="foot-col"><span className="h">Play</span><Link href="/associations">Find a league</Link><a href="#features">The app</a><Link href="/login">Sign in</Link></div>
            <div className="foot-col"><span className="h">Organize</span><a href="#start">Start a league</a><a href="#organizers">For organizers</a></div>
            <div className="foot-col"><span className="h">More</span><a href="mailto:martin@lovesoccer.app">Contact</a></div>
          </div>
        </div>
        <div className="wrap foot-base"><span>© 2026 LoveSoccer · New Orleans</span><span>Made by players, for players.</span></div>
      </footer>
    </div>
  );
}
