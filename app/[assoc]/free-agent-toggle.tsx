"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { setFreeAgent } from "./actions";

// Prototype's "Be a free agent" card, ported from the find-a-team flow.
export function FreeAgentToggle({
  assocId,
  slug,
  assocName,
  active,
}: {
  assocId: string;
  slug: string;
  assocName: string;
  active: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div
      style={{
        marginTop: 16, borderRadius: 14, padding: "14px 16px",
        border: `1px solid ${active ? C.win : C.line}`,
        background: active ? "#F1FAF3" : "#FAFAF7",
      }}
    >
      <div className="flex items-center justify-between" style={{ gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15.5, color: C.ink }}>
            Be a free agent
          </div>
          <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 3, lineHeight: 1.45 }}>
            {active
              ? `You're listed in ${assocName}. Managers can find and recruit you.`
              : `List yourself in ${assocName} and let managers recruit you.`}
          </div>
        </div>
        <button
          onClick={() =>
            startTransition(async () => {
              const r = await setFreeAgent(assocId, slug, !active);
              if (!r.ok) setError(r.error ?? "Something went wrong");
            })
          }
          disabled={pending}
          aria-label="Free agent"
          className="ccs-tap"
          style={{
            width: 40, height: 23, borderRadius: 23, border: "none", cursor: "pointer",
            background: active ? C.win : C.cut, position: "relative", flexShrink: 0,
            transition: "background .2s", opacity: pending ? 0.6 : 1,
          }}
        >
          <span
            style={{
              position: "absolute", top: 3, left: active ? 20 : 3, width: 17, height: 17,
              borderRadius: 17, background: "#fff", transition: "left .2s",
              boxShadow: "0 1px 2px rgba(0,0,0,.25)",
            }}
          />
        </button>
      </div>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
