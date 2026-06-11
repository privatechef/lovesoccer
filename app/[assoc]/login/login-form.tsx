"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { C, F } from "@/lib/design";

export function LoginForm({ assocSlug }: { assocSlug: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/${assocSlug}`,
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

  if (state === "sent") {
    return (
      <div className="ccs-up" style={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.6 }}>
        Check your email — we sent a sign-in link to{" "}
        <span style={{ fontFamily: F.display, fontWeight: 700, color: C.ink }}>{email}</span>.
      </div>
    );
  }

  return (
    <form onSubmit={sendLink} className="ccs-up">
      <label
        style={{
          display: "block", fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
          color: C.inkFaint, fontWeight: 700, marginBottom: 8,
        }}
      >
        Email
      </label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="ccs-in w-full"
        style={{
          fontFamily: F.body, padding: "12px 14px", borderRadius: 12,
          border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
        }}
      />
      <button
        type="submit"
        disabled={state === "sending"}
        className="ccs-tap w-full"
        style={{
          marginTop: 12, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
          fontFamily: F.display, fontWeight: 700, fontSize: 14.5, padding: "13px 16px",
          borderRadius: 12, opacity: state === "sending" ? 0.6 : 1,
        }}
      >
        {state === "sending" ? "Sending…" : "Email me a sign-in link"}
      </button>
      {state === "error" && (
        <div style={{ marginTop: 10, fontSize: 12, color: C.loss, lineHeight: 1.5 }}>
          Couldn&apos;t send the link{errorMsg ? ` — ${errorMsg}` : " — try again."}
        </div>
      )}
    </form>
  );
}
