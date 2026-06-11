"use client";

import { useTransition } from "react";
import { C, F } from "@/lib/design";
import { makeHome } from "./actions";

export function MakeHome({ assocId, slug, name }: { assocId: string; slug: string; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div
      className="flex items-center justify-between"
      style={{
        marginTop: 14, border: `1px solid ${C.line}`, background: "#FAFAF7",
        borderRadius: 12, padding: "12px 14px", gap: 12,
      }}
    >
      <span style={{ fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5 }}>
        Land here every time you sign in?
      </span>
      <button
        onClick={() => startTransition(() => makeHome(assocId, slug))}
        disabled={pending}
        className="ccs-tap"
        style={{
          flexShrink: 0, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
          fontFamily: F.display, fontWeight: 700, fontSize: 12.5, padding: "9px 14px",
          borderRadius: 10, opacity: pending ? 0.6 : 1,
        }}
      >
        Make {name} my home
      </button>
    </div>
  );
}
