"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { C, F } from "@/lib/design";

// Ported from the prototype's division selector (reference/CrescentCityLeague.jsx)
// — same styles; selection navigates via ?league= instead of setState.
export function LeagueSwitcher({
  leagues,
  selected,
  basePath,
}: {
  leagues: { slug: string; name: string; teamCount: number }[];
  selected: { slug: string; name: string };
  basePath: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", zIndex: 30 }} className="ccs-up">
      <button
        onClick={() => setOpen((o) => !o)}
        className="ccs-tap flex items-center gap-2"
        style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: C.ink }}
      >
        <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 19 }}>{selected.name}</span>
        <ChevronDown
          size={17}
          color={C.inkFaint}
          style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}
        />
      </button>
      {open && (
        <div
          style={{
            position: "absolute", top: "calc(100% + 8px)", left: 0, minWidth: 240,
            background: C.paper, borderRadius: 12, overflow: "hidden",
            boxShadow: "0 12px 30px rgba(0,0,0,0.10)", border: `1px solid ${C.line}`,
          }}
        >
          {leagues.map((d) => (
            <Link
              key={d.slug}
              href={`${basePath}?league=${d.slug}`}
              onClick={() => setOpen(false)}
              className="ccs-tap flex items-center justify-between w-full"
              style={{
                padding: "11px 14px", cursor: "pointer", textAlign: "left", textDecoration: "none",
                background: "transparent", color: d.slug === selected.slug ? C.accent : C.ink,
                borderBottom: `1px solid ${C.lineSoft}`,
              }}
            >
              <span style={{ fontFamily: F.display, fontWeight: 600, fontSize: 15 }}>{d.name}</span>
              <span style={{ fontSize: 12, color: C.inkFaint }}>{d.teamCount}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
