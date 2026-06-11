"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { approveClaim, declineClaim } from "./actions";

export function ClaimRow({
  assoc,
  claimId,
  claimant,
  role,
  scopeName,
  contact,
  filedAt,
}: {
  assoc: string;
  claimId: string;
  claimant: string;
  role: string;
  scopeName: string;
  contact: string | null;
  filedAt: string;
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
    <div style={{ padding: "13px 2px", borderBottom: `1px solid ${C.lineSoft}` }}>
      <div className="flex items-center justify-between" style={{ gap: 12 }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>
            {claimant}
          </span>
          <span style={{ fontSize: 11.5, color: C.inkFaint }}> · {filedAt}</span>
          <span style={{ display: "block", fontSize: 12.5, color: C.inkSoft, marginTop: 3, lineHeight: 1.45 }}>
            {role.replace("_", " ")} · <span style={{ fontWeight: 600 }}>{scopeName}</span>
            {contact ? ` · ${contact}` : ""}
          </span>
        </span>
        <span className="flex items-center" style={{ gap: 8, flexShrink: 0 }}>
          <button
            onClick={() => run(() => approveClaim(assoc, claimId))}
            disabled={pending}
            className="ccs-tap"
            style={{
              background: C.ink, color: "#fff", border: "none", cursor: "pointer",
              fontFamily: F.display, fontWeight: 700, fontSize: 12.5, padding: "9px 14px",
              borderRadius: 10, opacity: pending ? 0.6 : 1,
            }}
          >
            Approve
          </button>
          <button
            onClick={() => run(() => declineClaim(assoc, claimId))}
            disabled={pending}
            className="ccs-tap"
            style={{
              background: "#fff", color: C.inkSoft, border: `1px solid ${C.line}`, cursor: "pointer",
              fontFamily: F.display, fontWeight: 600, fontSize: 12.5, padding: "9px 14px",
              borderRadius: 10, opacity: pending ? 0.6 : 1,
            }}
          >
            Decline
          </button>
        </span>
      </div>
      {error && <div style={{ marginTop: 6, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
