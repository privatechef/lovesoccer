import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";

// T1: slug resolution against a constant; becomes a DB lookup once the schema lands (T3+).
const ASSOCIATIONS: Record<string, { name: string; season: string }> = {
  css: { name: "Crescent City Soccer", season: "Spring 2026" },
};

export default async function AssocHome({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const association = ASSOCIATIONS[assoc];
  if (!association) notFound();

  // T2 acceptance: a server component can call Supabase without crashing.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
            {association.name}
          </span>
          <span
            style={{
              marginLeft: "auto", fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            {association.season}
          </span>
        </div>
        <div style={{ height: 1, background: C.line, margin: "16px 0 14px" }} />
        <div className="ccs-up" style={{ fontSize: 12.5, color: C.inkSoft, lineHeight: 1.6 }}>
          The {association.name} app is coming online. Standings first.
        </div>
        {user && (
          <div style={{ marginTop: 10, fontSize: 10.5, color: C.inkFaint, letterSpacing: 1, textTransform: "uppercase" }}>
            Signed in
          </div>
        )}
      </div>
    </div>
  );
}
