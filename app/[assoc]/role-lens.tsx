"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { C, F } from "@/lib/design";

export type Surface = { key: string; label: string; href: string };

// "You're here as …" — surface indicator + switcher (MASTER II: roles are
// grants that compose; this selects a *surface*, never an identity).
export function RoleLens({ current, surfaces }: { current: string; surfaces: Surface[] }) {
  const [open, setOpen] = useState(false);
  const active = surfaces.find((s) => s.key === current) ?? surfaces[0];
  const single = surfaces.length <= 1;

  return (
    <div className="flex justify-end" style={{ position: "relative", zIndex: 40, marginBottom: 10 }}>
      <button
        onClick={() => !single && setOpen((o) => !o)}
        className="ccs-tap flex items-center"
        style={{
          gap: 7, background: "none", border: "none", padding: 0,
          cursor: single ? "default" : "pointer",
        }}
        aria-label="Switch surface"
      >
        <span style={{ fontSize: 10, letterSpacing: 1.2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 600 }}>
          You’re here as
        </span>
        <span
          className="flex items-center"
          style={{
            gap: 5, background: C.ink, color: "#fff", borderRadius: 999, padding: "4px 10px",
            fontFamily: F.display, fontWeight: 700, fontSize: 10.5, letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {active.label}
          {!single && <ChevronDown size={12} color="#A1A1AA" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />}
        </span>
      </button>
      {open && (
        <div
          style={{
            position: "absolute", top: "calc(100% + 8px)", right: 0, minWidth: 200,
            background: C.paper, borderRadius: 12, overflow: "hidden",
            boxShadow: "0 12px 30px rgba(0,0,0,0.10)", border: `1px solid ${C.line}`,
          }}
        >
          {surfaces.map((s) => (
            <Link
              key={s.key}
              href={s.href}
              onClick={() => setOpen(false)}
              className="ccs-tap flex items-center justify-between w-full"
              style={{
                padding: "11px 14px", textAlign: "left", textDecoration: "none",
                color: s.key === current ? C.accent : C.ink,
                borderBottom: `1px solid ${C.lineSoft}`,
              }}
            >
              <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 14 }}>{s.label}</span>
              {s.key === current && <Check size={15} color={C.accent} />}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
