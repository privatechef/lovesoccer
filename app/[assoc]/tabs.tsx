import Link from "next/link";
import { C, F } from "@/lib/design";

// Prototype tab bar (reference/CrescentCityLeague.jsx) — underline tabs,
// active = ink text + 2px ink bottom border, inactive = inkFaint.
export function Tabs({
  slug,
  active,
  league,
}: {
  slug: string;
  active: "home" | "fixtures" | "table";
  league?: string;
}) {
  const q = league ? `?league=${league}` : "";
  const items: [typeof active, string, string][] = [
    ["home", "Home", `/${slug}`],
    ["fixtures", "Fixtures", `/${slug}/fixtures${q}`],
    ["table", "Table", `/${slug}/table${q}`],
  ];
  return (
    <div style={{ display: "flex", gap: 20, marginTop: 18, borderBottom: `1px solid ${C.line}` }}>
      {items.map(([k, lbl, href]) => (
        <Link
          key={k}
          href={href}
          className="ccs-tap"
          style={{
            padding: "0 0 10px", fontFamily: F.body, fontWeight: 600, fontSize: 14,
            letterSpacing: 0.2, color: active === k ? C.ink : C.inkFaint, textDecoration: "none",
            borderBottom: `2px solid ${active === k ? C.ink : "transparent"}`, marginBottom: -1,
          }}
        >
          {lbl}
        </Link>
      ))}
    </div>
  );
}
