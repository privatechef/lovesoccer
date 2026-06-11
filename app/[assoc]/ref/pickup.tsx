"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { dropMatch, pickUpMatch } from "./actions";

export function PickupButton({
  assoc,
  matchId,
  mine,
}: {
  assoc: string;
  matchId: string;
  mine: boolean;
}) {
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
    <span className="flex items-center" style={{ gap: 8, flexShrink: 0 }}>
      {error && <span style={{ fontSize: 11, color: C.loss }}>{error}</span>}
      {mine ? (
        <button
          onClick={() => run(() => dropMatch(assoc, matchId))}
          disabled={pending}
          className="ccs-tap"
          style={{
            background: "#fff", color: C.inkSoft, border: `1px solid ${C.line}`, cursor: "pointer",
            fontFamily: F.display, fontWeight: 600, fontSize: 12, padding: "8px 12px",
            borderRadius: 10, opacity: pending ? 0.6 : 1,
          }}
        >
          Drop
        </button>
      ) : (
        <button
          onClick={() => run(() => pickUpMatch(assoc, matchId))}
          disabled={pending}
          className="ccs-tap"
          style={{
            background: C.ink, color: "#fff", border: "none", cursor: "pointer",
            fontFamily: F.display, fontWeight: 700, fontSize: 12, padding: "8px 14px",
            borderRadius: 10, opacity: pending ? 0.6 : 1,
          }}
        >
          Pick up
        </button>
      )}
    </span>
  );
}
