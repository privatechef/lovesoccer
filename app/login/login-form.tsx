"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { WARM } from "@/lib/design";

// II.3 — navy field, the embroidered crest above a single cream card, one
// input, one gold pill button, Newsreader italic welcome line.
export function LoginForm({ next }: { next: string | null }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/landing";
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(dest)}`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        setState("error");
      } else {
        setState("sent");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      setState("error");
    }
  }

  const serif = "var(--font-warm-serif), Georgia, serif";
  const display = "var(--font-warm-display), system-ui, sans-serif";

  return (
    <main
      className="flex flex-col items-center justify-center"
      style={{ minHeight: "100vh", background: WARM.navy, padding: "48px 24px" }}
    >
      <Image
        src="/crest.jpg"
        alt="LoveSoccer — We Love Soccer crest"
        width={104}
        height={104}
        priority
        style={{ borderRadius: 18, boxShadow: "0 18px 44px rgba(0,0,0,0.5)" }}
      />
      <div
        style={{
          marginTop: 28, width: "100%", maxWidth: 380, background: WARM.cream,
          borderRadius: 20, padding: "30px 28px 28px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            fontFamily: serif, fontStyle: "italic", fontSize: 22, lineHeight: 1.25,
            color: WARM.navy, textAlign: "center",
          }}
        >
          Welcome back to the game.
        </div>

        {state === "sent" ? (
          <div style={{ marginTop: 18, textAlign: "center" }}>
            <div style={{ fontFamily: display, fontWeight: 700, fontSize: 16, color: WARM.ink }}>
              Check your inbox
            </div>
            <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.5, color: WARM.muted, marginTop: 8 }}>
              We sent a sign-in link to <span style={{ color: WARM.ink }}>{email}</span>. Tap it
              and you&apos;re in.
            </div>
            <button
              onClick={() => setState("idle")}
              className="ccs-tap"
              style={{
                marginTop: 16, background: "none", border: "none", cursor: "pointer",
                fontFamily: display, fontSize: 12.5, fontWeight: 600, color: WARM.rust,
              }}
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={sendLink} style={{ marginTop: 20 }}>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="ccs-in w-full"
              style={{
                fontFamily: display, padding: "13px 16px", borderRadius: 999,
                border: `1px solid ${WARM.paperline}`, background: "#fff",
                color: WARM.ink, outline: "none", textAlign: "center",
              }}
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="ccs-tap w-full"
              style={{
                marginTop: 12, background: WARM.gold, color: WARM.navy, border: "none",
                cursor: "pointer", fontFamily: display, fontWeight: 700, fontSize: 15.5,
                padding: "13px 16px", borderRadius: 999, opacity: state === "sending" ? 0.6 : 1,
              }}
            >
              {state === "sending" ? "Sending…" : "Send me a link"}
            </button>
            {state === "error" && (
              <div
                style={{
                  marginTop: 12, fontFamily: display, fontSize: 12.5, lineHeight: 1.5,
                  color: WARM.rust, textAlign: "center",
                }}
              >
                Couldn&apos;t send the link{errorMsg ? ` — ${errorMsg}` : ""}
              </div>
            )}
          </form>
        )}
      </div>
      <div
        style={{
          marginTop: 18, fontFamily: display, fontSize: 12, letterSpacing: 0.4,
          color: WARM.bluemist, textAlign: "center", lineHeight: 1.6,
        }}
      >
        No password. New here? The same link signs you up.
      </div>
    </main>
  );
}
