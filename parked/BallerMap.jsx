import React, { useState } from "react";

// BallerMap — a warm, beautiful map of places to play soccer.
// Hero moment: tap "Crescent City Soccer" and their fields light up like floodlights.

const C = {
  paper: "#F6F2EA", paper2: "#EFEADF", block: "#ECE6D9", blockEdge: "#E3DCCB",
  park: "#CBE0B4", parkEdge: "#B6D29A", water: "#A8D3E6",
  road: "#FFFFFF", roadCasing: "#E7E0D1",
  ink: "#2A2925", inkSoft: "#746F64", inkFaint: "#A39C8C",
  brand: "#E5341F", amber: "#F4A638", gold: "#F6C75A", card: "#FFFFFF",
  green: "#3C7D4E", line: "#ECE6DA",
};
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, system-ui, sans-serif";

const FIELDS = [
  { id: "panam", name: "Pan American Stadium", kind: "Stadium", surface: "Turf", lights: true,
    ccs: true, league: "Friday Over 40", next: "Fri 7:00 PM · vs Napoleon FC", lat: 29.9946, lng: -90.0921, x: 43, y: 30 },
  { id: "pitch3", name: "City Park · Pitch 3", kind: "Full field", surface: "Grass", lights: false,
    ccs: true, league: "Friday Over 40", next: "Fri 8:15 PM · vs Zinnia FC", lat: 29.9905, lng: -90.095, x: 58, y: 40 },
  { id: "green", name: "Green Field", kind: "Full field", surface: "Grass", lights: true,
    ccs: true, league: "Friday Over 40", next: "Fri 6:00 PM · vs Swamp Chickens", lat: 29.9912, lng: -90.0976, x: 38, y: 47 },
  { id: "lakeshore", name: "Lakeshore Turf", kind: "Full field", surface: "Turf", lights: true, ccs: false, lat: 30.02, lng: -90.09, x: 70, y: 24 },
  { id: "cage", name: "Marconi Cage", kind: "Cage", surface: "Concrete", lights: true, ccs: false, lat: 29.99, lng: -90.105, x: 75, y: 61 },
  { id: "marsh", name: "Marsh Pitch", kind: "Full field", surface: "Grass", lights: false, ccs: false, lat: 30.0, lng: -90.08, x: 21, y: 69 },
  { id: "bayou", name: "Bayou Cage", kind: "Cage", surface: "Concrete", lights: false, ccs: false, lat: 29.985, lng: -90.088, x: 52, y: 81 },
  { id: "audubon", name: "Audubon Pitch", kind: "Full field", surface: "Grass", lights: true, ccs: false, lat: 29.92, lng: -90.12, x: 30, y: 88 },
];

const ccsFields = FIELDS.filter((f) => f.ccs);
const cx = ccsFields.reduce((s, f) => s + f.x, 0) / ccsFields.length;
const cy = ccsFields.reduce((s, f) => s + f.y, 0) / ccsFields.length;
const hull = ccsFields.map((f) => {
  const dx = f.x - cx, dy = f.y - cy, m = Math.hypot(dx, dy) || 1;
  return [f.x + (dx / m) * 9.5, f.y + (dy / m) * 9.5].join(",");
}).join(" ");
const mapsDir = (f) => `https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`;

function Pitch({ size = 16, color }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke={color} strokeWidth="1.6" />
      <line x1="12" y1="6" x2="12" y2="18" stroke={color} strokeWidth="1.4" />
      <circle cx="12" cy="12" r="2.4" fill="none" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

export default function BallerMap() {
  const [lit, setLit] = useState(false);
  const [sel, setSel] = useState(null);
  const [toast, setToast] = useState(null);
  const fire = (m) => { setToast(m); setTimeout(() => setToast(null), 1900); };
  const selected = FIELDS.find((f) => f.id === sel);
  const ccsIndex = (id) => ccsFields.findIndex((f) => f.id === id);

  const lightsOff = () => { setLit(false); setSel(null); };

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", minHeight: 560, overflow: "hidden",
      background: C.paper, fontFamily: FONT, color: C.ink, WebkitFontSmoothing: "antialiased", userSelect: "none" }}>
      <style>{`
        @keyframes flare { 0%{transform:scale(.4);opacity:.9} 100%{transform:scale(2.4);opacity:0} }
        @keyframes rise { from{transform:translateY(14px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes pop { from{opacity:0;transform:translate(-50%,4px)} to{opacity:1;transform:translate(-50%,0)} }
        .bm-tap{transition:transform .16s ease} .bm-tap:active{transform:scale(.96)}
        .bm-pin{transition:transform .5s cubic-bezier(.2,.8,.2,1), opacity .5s ease, filter .5s ease}
        .bm-card{transition:box-shadow .2s ease}
      `}</style>

      {/* ===== WARM MAP ===== */}
      <svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <rect width="100" height="150" fill={C.paper} />
        {/* soft city blocks */}
        {[[6,14,16,10],[26,10,14,9],[64,12,15,11],[82,20,12,14],[8,40,12,12],[6,96,16,12],[80,92,16,14],[64,120,20,14],[18,124,16,12],[40,128,18,10]]
          .map((b,i)=>(<rect key={i} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx="2.2" fill={C.block} stroke={C.blockEdge} strokeWidth="0.4"/>))}
        {/* park */}
        <path d="M16 32 Q13 20 30 18 Q53 14 72 21 Q88 27 85 49 Q84 72 64 88 Q43 102 27 89 Q11 75 15 50 Z"
          fill={C.park} stroke={C.parkEdge} strokeWidth="0.9" />
        {/* water */}
        <path d="M28 94 Q40 70 35 53 Q31 41 49 35 Q62 31 68 41"
          fill="none" stroke={C.water} strokeWidth="5.5" strokeLinecap="round" />
        <path d="M60 98 Q70 86 67 70 Q65 57 78 51"
          fill="none" stroke={C.water} strokeWidth="3.6" strokeLinecap="round" opacity="0.85" />
        {/* roads: casing + fill */}
        {[["M0 56 Q50 50 100 54","1.9","1.2"],["M47 0 Q50 75 53 150","1.9","1.2"],["M0 108 Q50 104 100 112","1.4","0.8"],["M20 0 L24 150","1.2","0.7"],["M78 0 L74 150","1.2","0.7"]]
          .map((r,i)=>(<g key={i}><path d={r[0]} fill="none" stroke={C.roadCasing} strokeWidth={r[1]}/><path d={r[0]} fill="none" stroke={C.road} strokeWidth={r[2]}/></g>))}
        {/* labels */}
        <text x="50" y="64" fill={C.green} fontSize="3" fontFamily={FONT} fontWeight="600" textAnchor="middle" opacity="0.55" letterSpacing="0.4">City Park</text>
        <text x="33" y="80" fill="#5E8FA6" fontSize="2.3" fontFamily={FONT} textAnchor="middle" opacity="0.7" transform="rotate(-20 33 80)">Bayou St. John</text>
      </svg>

      {/* ===== SPOTLIGHT SCRIM (dims everything but the lit fields) ===== */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: lit ? "auto" : "none",
        background: "radial-gradient(120% 80% at " + cx + "% " + cy + "%, rgba(36,26,30,0) 26%, rgba(36,26,30,0.42) 70%)",
        opacity: lit ? 1 : 0, transition: "opacity .6s ease" }} onClick={() => lit && lightsOff()} />

      {/* ===== FOOTPRINT (appears when lit) ===== */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none",
          opacity: lit ? 1 : 0, transition: "opacity .6s ease" }}>
        <polygon points={hull} fill={C.brand + "12"} stroke={C.brand} strokeWidth="0.35" strokeDasharray="1.4 1.2" opacity="0.75" />
      </svg>
      {lit && (
        <div style={{ position: "absolute", left: cx + "%", top: (cy - 18) + "%", transform: "translate(-50%,-50%)",
          pointerEvents: "none", display: "flex", alignItems: "center", gap: 7, background: "#fff",
          border: "1px solid " + C.brand, borderRadius: 999, padding: "5px 12px", animation: "pop .5s .2s both",
          boxShadow: "0 6px 18px rgba(0,0,0,0.14)" }}>
          <span style={{ color: C.brand, fontSize: 12 }}>⚜</span>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.6, color: C.ink, whiteSpace: "nowrap" }}>CRESCENT CITY SOCCER</span>
        </div>
      )}

      {/* ===== FIELD MARKERS ===== */}
      {FIELDS.map((f) => {
        const isCCS = f.ccs;
        const isLit = lit && isCCS;
        const isSel = sel === f.id;
        const dim = lit && !isCCS;
        const base = isLit ? 44 : 34;
        const delay = isCCS ? ccsIndex(f.id) * 0.14 : 0;
        return (
          <button key={f.id} className="bm-tap" aria-label={f.name}
            onClick={() => { if (dim) return; if (isCCS && !lit) setLit(true); setSel(f.id); }}
            style={{ position: "absolute", left: f.x + "%", top: f.y + "%", transform: "translate(-50%,-50%)",
              background: "none", border: "none", padding: 0, cursor: dim ? "default" : "pointer",
              zIndex: isSel ? 40 : isLit ? 30 : dim ? 5 : 15 }}>
            {/* warm floodlight glow */}
            {isLit && (
              <span style={{ position: "absolute", left: "50%", top: "50%", width: base + 70, height: base + 70,
                transform: "translate(-50%,-50%)", borderRadius: "50%", pointerEvents: "none",
                background: "radial-gradient(closest-side, " + C.gold + "cc, " + C.amber + "55 45%, transparent 72%)",
                animation: "rise .6s ease both", animationDelay: delay + "s", filter: "blur(1px)" }} />
            )}
            {/* one-shot flare ring (the flick-on) */}
            {isLit && (
              <span style={{ position: "absolute", left: "50%", top: "50%", width: base, height: base,
                transform: "translate(-50%,-50%)", borderRadius: "50%", border: "2px solid #fff",
                animation: "flare .7s ease-out both", animationDelay: delay + "s", pointerEvents: "none" }} />
            )}
            <span className="bm-pin" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
              width: base, height: base, borderRadius: "50%",
              background: isLit ? C.brand : "#fff",
              border: isLit ? "3px solid " + C.gold : "2px solid #fff",
              boxShadow: isLit ? "0 8px 22px rgba(229,52,31,0.45)" : "0 3px 10px rgba(0,0,0,0.22)",
              transform: "scale(" + (isLit ? 1 : dim ? 0.82 : 1) + ")",
              opacity: dim ? 0.32 : 1, filter: dim ? "grayscale(0.6)" : "none",
              transitionDelay: (isLit ? delay : 0) + "s" }}>
              <Pitch size={isLit ? 22 : 17} color={isLit ? "#fff" : C.green} />
            </span>
            {/* caption when lit */}
            {isLit && (
              <span style={{ position: "absolute", left: "50%", top: "calc(100% + 6px)", transform: "translateX(-50%)",
                whiteSpace: "nowrap", fontSize: 10, fontWeight: 700, color: "#fff", background: "rgba(20,16,18,0.78)",
                padding: "3px 8px", borderRadius: 7, animation: "pop .5s both", animationDelay: (delay + 0.15) + "s" }}>
                {f.name.replace("City Park · ", "")}
              </span>
            )}
          </button>
        );
      })}

      {/* ===== TOP BAR ===== */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "14px 14px 0", pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ width: 26, height: 26, borderRadius: 8, background: C.brand, display: "flex",
              alignItems: "center", justifyContent: "center", boxShadow: "0 3px 8px rgba(229,52,31,0.4)" }}>
              <span style={{ color: "#fff", fontSize: 14 }}>⚜</span>
            </span>
            <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: -0.3, color: C.ink,
              textShadow: "0 1px 6px rgba(246,242,234,0.9)" }}>BallerMap</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 9, background: "#fff", borderRadius: 13,
          padding: "11px 14px", boxShadow: "0 4px 16px rgba(0,0,0,0.1)", pointerEvents: "auto" }}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke={C.inkFaint} strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.5" y2="16.5" /></svg>
          <span style={{ fontSize: 14, color: C.inkFaint }}>Search fields, cages, stadiums…</span>
        </div>
      </div>

      {/* ===== TOAST ===== */}
      {toast && (
        <div style={{ position: "absolute", left: "50%", top: 120, transform: "translateX(-50%)", zIndex: 60,
          background: C.ink, color: "#fff", borderRadius: 11, padding: "10px 15px", fontSize: 13,
          boxShadow: "0 8px 22px rgba(0,0,0,0.3)" }}>{toast}</div>
      )}

      {/* ===== BOTTOM: field detail, or the CCS card ===== */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 10, zIndex: 50 }}>
        {selected ? (
          <div className="bm-card" style={{ background: C.card, borderRadius: 20, padding: "16px 16px 14px",
            boxShadow: "0 -6px 30px rgba(0,0,0,0.16)", animation: "rise .26s ease both" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.4, color: selected.ccs ? C.brand : C.inkFaint }}>
                  {selected.ccs ? "Crescent City Soccer field" : "Place to play"}
                </div>
                <div style={{ fontSize: 21, fontWeight: 700, color: C.ink, marginTop: 3, letterSpacing: -0.3 }}>{selected.name}</div>
              </div>
              <button className="bm-tap" onClick={() => setSel(null)} aria-label="Back"
                style={{ flexShrink: 0, width: 32, height: 32, borderRadius: "50%", cursor: "pointer",
                  background: C.paper2, border: "none", color: C.inkSoft, fontSize: 16 }}>✕</button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 13 }}>
              {[selected.kind, selected.surface, selected.lights ? "Lights" : "No lights"].map((t) => (
                <span key={t} style={{ fontSize: 12, fontWeight: 600, color: C.inkSoft, padding: "6px 11px",
                  borderRadius: 9, background: C.paper2 }}>{t}</span>
              ))}
            </div>
            {selected.ccs && (
              <div style={{ marginTop: 13, padding: "13px 14px", borderRadius: 14, background: "#FFF6F4", border: "1px solid #F8D3CC" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: C.brand, fontSize: 15 }}>⚜</span>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: C.ink }}>Home of {selected.league}</span>
                </div>
                <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 6 }}>
                  Next match · <span style={{ color: C.ink, fontWeight: 600 }}>{selected.next}</span>
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <a href={mapsDir(selected)} target="_blank" rel="noopener noreferrer" className="bm-tap"
                style={{ flex: 1, textAlign: "center", textDecoration: "none", padding: "13px", borderRadius: 13,
                  background: C.ink, color: "#fff", fontWeight: 700, fontSize: 14.5 }}>Directions</a>
              {selected.ccs ? (
                <button className="bm-tap" onClick={() => fire("Opening " + selected.league + " in the league app…")}
                  style={{ flex: 1, padding: "13px", borderRadius: 13, cursor: "pointer", background: C.brand, color: "#fff",
                    border: "none", fontFamily: FONT, fontWeight: 700, fontSize: 14.5 }}>Open league →</button>
              ) : (
                <button className="bm-tap" onClick={() => fire("Start a league or pickup game here — soon")}
                  style={{ flex: 1, padding: "13px", borderRadius: 13, cursor: "pointer", background: "#fff", color: C.ink,
                    border: "1px solid " + C.line, fontFamily: FONT, fontWeight: 700, fontSize: 14 }}>Play here</button>
              )}
            </div>
          </div>
        ) : (
          <div className="bm-card" onClick={() => !lit && setLit(true)}
            style={{ background: C.card, borderRadius: 20, padding: 14, cursor: lit ? "default" : "pointer",
              boxShadow: "0 -6px 30px rgba(0,0,0,0.14)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
              <span style={{ width: 50, height: 50, flexShrink: 0, borderRadius: 14, background: C.brand,
                display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 5px 14px rgba(229,52,31,0.4)" }}>
                <span style={{ color: "#fff", fontSize: 24 }}>⚜</span>
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: C.ink, letterSpacing: -0.2 }}>Crescent City Soccer</div>
                <div style={{ fontSize: 13, color: C.inkSoft, marginTop: 2 }}>
                  {lit ? "Lights on · 3 fields across City Park" : "Friday Over 40 · 8 teams · New Orleans"}
                </div>
              </div>
              {lit ? (
                <button className="bm-tap" onClick={(e) => { e.stopPropagation(); lightsOff(); }}
                  style={{ flexShrink: 0, padding: "9px 14px", borderRadius: 11, cursor: "pointer", background: C.paper2,
                    border: "none", color: C.inkSoft, fontFamily: FONT, fontWeight: 700, fontSize: 12.5 }}>Lights off</button>
              ) : (
                <span style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 6, color: C.brand, fontWeight: 700, fontSize: 13 }}>
                  Light up
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke={C.brand} strokeWidth="2.4"><polyline points="9 6 15 12 9 18" /></svg>
                </span>
              )}
            </div>
            {lit && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid " + C.line, animation: "rise .3s ease both" }}>
                {ccsFields.map((f) => (
                  <button key={f.id} className="bm-tap" onClick={() => setSel(f.id)}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: "9px 4px",
                      background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, background: "#FFF1ED",
                      display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Pitch size={15} color={C.brand} />
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: 14.5, fontWeight: 600, color: C.ink, display: "block" }}>{f.name}</span>
                      <span style={{ fontSize: 12, color: C.inkSoft }}>{f.next}</span>
                    </span>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke={C.inkFaint} strokeWidth="2"><polyline points="9 6 15 12 9 18" /></svg>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
