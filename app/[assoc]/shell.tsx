import { C, F } from "@/lib/design";

// §3a app shell — every association page lives inside this.
export function Shell({
  name,
  season,
  children,
}: {
  name: string;
  season: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: "100vh", fontFamily: F.body, color: C.ink, background: C.paper }}>
      <div className="mx-auto" style={{ maxWidth: 600, padding: "40px 22px 56px" }}>
        <div className="flex items-center" style={{ gap: 9 }}>
          <span style={{ fontSize: 15, color: C.accent, lineHeight: 1 }}>⚜</span>
          <span
            style={{
              fontFamily: F.display, fontWeight: 800, fontSize: 13.5, letterSpacing: 1.5,
              textTransform: "uppercase", color: C.ink,
            }}
          >
            {name}
          </span>
          <span
            style={{
              marginLeft: "auto", fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            {season}
          </span>
        </div>
        <div style={{ height: 1, background: C.line, margin: "16px 0 14px" }} />
        {children}
      </div>
    </div>
  );
}
