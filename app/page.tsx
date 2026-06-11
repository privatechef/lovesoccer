import Link from "next/link";
import { WARM } from "@/lib/design";

// Minimal homepage placeholder (brief §3c, DESIGN_NOTES rule 2): a stripped
// single-screen hero in the warm register. The full marketing page is a later milestone.
export default function Home() {
  return (
    <main
      className="flex flex-col items-center justify-center text-center"
      style={{ minHeight: "100vh", background: WARM.cream, color: WARM.ink, padding: "48px 24px" }}
    >
      <div
        style={{
          fontFamily: "var(--font-warm-display), system-ui, sans-serif",
          fontSize: 13,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: WARM.rust,
          fontWeight: 600,
        }}
      >
        The beautiful game
      </div>
      <h1
        style={{
          fontFamily: "var(--font-warm-display), system-ui, sans-serif",
          fontWeight: 700,
          fontSize: "clamp(38px, 7vw, 72px)",
          lineHeight: 1.05,
          color: WARM.navy,
          maxWidth: 720,
          margin: "22px 0 0",
        }}
      >
        We all fell for the{" "}
        <em style={{ fontFamily: "var(--font-warm-serif), Georgia, serif", fontStyle: "italic" }}>
          same
        </em>{" "}
        game.
      </h1>
      <p
        style={{
          fontFamily: "var(--font-warm-serif), Georgia, serif",
          fontSize: "clamp(17px, 2.4vw, 21px)",
          lineHeight: 1.5,
          color: WARM.muted,
          maxWidth: 520,
          margin: "20px 0 0",
        }}
      >
        LoveSoccer is a home for grassroots leagues — schedules, standings, and match nights,
        kept by the people who play them.
      </p>
      <Link
        href="/css"
        className="ccs-tap"
        style={{
          marginTop: 36,
          display: "inline-block",
          background: WARM.navy,
          color: WARM.cream,
          textDecoration: "none",
          fontFamily: "var(--font-warm-display), system-ui, sans-serif",
          fontWeight: 600,
          fontSize: 16,
          padding: "15px 28px",
          borderRadius: 999,
        }}
      >
        Crescent City Soccer →
      </Link>
      <div
        style={{
          marginTop: 14,
          fontFamily: "var(--font-warm-display), system-ui, sans-serif",
          fontSize: 12.5,
          color: WARM.sage,
        }}
      >
        The first association on LoveSoccer · New Orleans, LA
      </div>
      <Link
        href="/login"
        className="ccs-tap"
        style={{
          marginTop: 30,
          fontFamily: "var(--font-warm-display), system-ui, sans-serif",
          fontSize: 13.5,
          fontWeight: 600,
          color: WARM.rust,
          textDecoration: "none",
        }}
      >
        Sign in →
      </Link>
    </main>
  );
}
