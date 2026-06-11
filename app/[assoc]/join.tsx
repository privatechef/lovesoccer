"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { requestJoin } from "./actions";

export function JoinRequest({ assocId, slug, name }: { assocId: string; slug: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div style={{ marginTop: 14 }}>
      <button
        onClick={() =>
          startTransition(async () => {
            const r = await requestJoin(assocId, slug);
            if (!r.ok) setError(r.error ?? "Something went wrong");
          })
        }
        disabled={pending}
        className="ccs-tap w-full"
        style={{
          background: "#fff", border: `1px solid ${C.line}`, color: C.ink, cursor: "pointer",
          fontFamily: F.display, fontWeight: 700, fontSize: 14.5, padding: "13px 16px",
          borderRadius: 12, opacity: pending ? 0.6 : 1,
        }}
      >
        Request to join {name}
      </button>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
