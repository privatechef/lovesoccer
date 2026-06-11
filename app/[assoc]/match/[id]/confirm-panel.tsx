"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { confirmResult, disputeResult } from "./actions";

// Manager-only panel on a submitted result (eligibility re-checked in the RPC).
export function ConfirmPanel({ assoc, matchId }: { assoc: string; matchId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Something went wrong");
    });
  };
  return (
    <div
      style={{
        marginTop: 18, border: `1px solid ${C.line}`, background: "#FAFAF7",
        borderRadius: 14, padding: "14px 15px",
      }}
    >
      <div
        style={{
          fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
          color: C.draw, fontWeight: 700,
        }}
      >
        Result submitted — confirm it?
      </div>
      <div style={{ fontSize: 12, color: C.inkSoft, marginTop: 5, lineHeight: 1.5 }}>
        Confirming makes the score official and moves the table. Disputing flags it for the league.
      </div>
      <div className="flex" style={{ gap: 8, marginTop: 12 }}>
        <button
          onClick={() => run(() => confirmResult(assoc, matchId))}
          disabled={pending}
          className="ccs-tap"
          style={{
            flex: 1, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
            fontFamily: F.display, fontWeight: 700, fontSize: 13.5, padding: "12px 0",
            borderRadius: 11, opacity: pending ? 0.6 : 1,
          }}
        >
          Confirm result
        </button>
        <button
          onClick={() => run(() => disputeResult(assoc, matchId))}
          disabled={pending}
          className="ccs-tap"
          style={{
            flex: 1, background: "#fff", color: C.loss, border: `1px solid ${C.line}`,
            cursor: "pointer", fontFamily: F.display, fontWeight: 600, fontSize: 13.5,
            padding: "12px 0", borderRadius: 11, opacity: pending ? 0.6 : 1,
          }}
        >
          Dispute
        </button>
      </div>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
