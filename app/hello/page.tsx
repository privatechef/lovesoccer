import { redirect } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { WARM } from "@/lib/design";
import { setName, skipName } from "./actions";

// II.3 — the one-field hello on first landing. One ask, skippable, never again.
export default async function HelloPage({
  searchParams,
}: {
  searchParams: Promise<{ then?: string }>;
}) {
  const { then } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const serif = "var(--font-warm-serif), Georgia, serif";
  const display = "var(--font-warm-display), system-ui, sans-serif";

  return (
    <main
      className="flex flex-col items-center justify-center"
      style={{ minHeight: "100vh", background: WARM.navy, padding: "48px 24px" }}
    >
      <Image
        src="/crest.jpg"
        alt="LoveSoccer crest"
        width={84}
        height={84}
        style={{ borderRadius: 15, boxShadow: "0 14px 34px rgba(0,0,0,0.4)" }}
      />
      <div
        style={{
          marginTop: 26, width: "100%", maxWidth: 380, background: WARM.cream,
          borderRadius: 20, padding: "30px 28px 26px", textAlign: "center",
          boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 22, lineHeight: 1.25, color: WARM.navy }}>
          What should we call you?
        </div>
        <form action={setName} style={{ marginTop: 18 }}>
          <input type="hidden" name="then" value={then ?? "/landing"} />
          <input
            name="name"
            autoFocus
            placeholder="Your name"
            className="ccs-in w-full"
            style={{
              fontFamily: display, padding: "13px 16px", borderRadius: 999,
              border: `1px solid ${WARM.paperline}`, background: "#fff",
              color: WARM.ink, outline: "none", textAlign: "center",
            }}
          />
          <button
            type="submit"
            className="ccs-tap w-full"
            style={{
              marginTop: 12, background: WARM.gold, color: WARM.navy, border: "none",
              cursor: "pointer", fontFamily: display, fontWeight: 700, fontSize: 15.5,
              padding: "13px 16px", borderRadius: 999,
            }}
          >
            Continue
          </button>
        </form>
        <form action={skipName} style={{ marginTop: 12 }}>
          <input type="hidden" name="then" value={then ?? "/landing"} />
          <button
            type="submit"
            className="ccs-tap"
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontFamily: display, fontSize: 12.5, fontWeight: 600, color: WARM.muted,
            }}
          >
            Skip
          </button>
        </form>
      </div>
    </main>
  );
}
