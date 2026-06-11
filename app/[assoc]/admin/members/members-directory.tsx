"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { C, F } from "@/lib/design";

export type MemberRow = {
  userId: string;
  name: string;
  joinedAt: string;
  roles: string[];
  teams: string[];
  freeAgent: boolean;
};

const ROLE_LABEL: Record<string, string> = {
  association_manager: "Manager",
  league_manager: "League mgr",
  deputy: "Deputy",
  club_owner: "Club owner",
  team_manager: "Team mgr",
  captain: "Captain",
  referee: "Referee",
  player: "Player",
};
const FILTERS = [
  ["all", "All"],
  ["association_manager", "Managers"],
  ["referee", "Referees"],
  ["team_manager", "Team mgrs"],
  ["captain", "Captains"],
  ["free_agent", "Free agents"],
] as const;
type Filter = (typeof FILTERS)[number][0];
type Sort = "name" | "joined";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Chicago" });

function RoleChip({ role }: { role: string }) {
  const lead = role === "association_manager";
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", padding: "2px 7px", borderRadius: 5,
        fontFamily: F.body, fontSize: 9.5, fontWeight: 700, letterSpacing: 0.8,
        textTransform: "uppercase",
        background: lead ? C.ink : "transparent",
        color: lead ? "#fff" : C.inkSoft,
        border: `1px solid ${lead ? C.ink : C.line}`,
      }}
    >
      {ROLE_LABEL[role] ?? role}
    </span>
  );
}

export function MembersDirectory({ rows }: { rows: MemberRow[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("name");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = rows;
    if (needle)
      r = r.filter(
        (m) =>
          m.name.toLowerCase().includes(needle) ||
          m.teams.some((t) => t.toLowerCase().includes(needle))
      );
    if (filter === "free_agent") r = r.filter((m) => m.freeAgent);
    else if (filter !== "all") r = r.filter((m) => m.roles.includes(filter));
    return [...r].sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
    );
  }, [rows, q, filter, sort]);

  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;

  return (
    <div>
      {/* header — count + sort */}
      <div className="flex items-baseline justify-between" style={{ marginTop: 18, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
        <span style={eyebrow}>
          Members · {rows.length}
          {shown.length !== rows.length ? ` · ${shown.length} shown` : ""}
        </span>
        <span className="flex items-center" style={{ gap: 10 }}>
          {(
            [
              ["name", "A–Z"],
              ["joined", "Newest"],
            ] as [Sort, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setSort(k)}
              className="ccs-tap"
              style={{
                background: "none", border: "none", cursor: "pointer", padding: "0 0 2px",
                fontFamily: F.body, fontWeight: 600, fontSize: 11, letterSpacing: 0.6,
                textTransform: "uppercase",
                color: sort === k ? C.ink : C.inkFaint,
                borderBottom: `2px solid ${sort === k ? C.ink : "transparent"}`,
              }}
            >
              {lbl}
            </button>
          ))}
        </span>
      </div>

      {/* search */}
      <div style={{ position: "relative", marginTop: 14 }}>
        <Search
          size={14}
          color={C.inkFaint}
          style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }}
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or team…"
          className="ccs-in w-full"
          style={{
            fontFamily: F.body, padding: "11px 14px 11px 36px", borderRadius: 12,
            border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
          }}
        />
      </div>

      {/* filter chips */}
      <div className="flex" style={{ gap: 7, marginTop: 12, flexWrap: "wrap" }}>
        {FILTERS.map(([k, lbl]) => {
          const on = filter === k;
          return (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className="ccs-tap ccs-seg"
              style={{
                padding: "6px 12px", borderRadius: 999, cursor: "pointer",
                fontFamily: F.body, fontWeight: 600, fontSize: 11.5, letterSpacing: 0.3,
                border: `1px solid ${on ? C.ink : C.line}`,
                background: on ? C.ink : "transparent",
                color: on ? "#fff" : C.inkSoft,
              }}
            >
              {lbl}
            </button>
          );
        })}
      </div>

      {/* rows */}
      <div style={{ marginTop: 8 }}>
        {shown.length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "26px 0", textAlign: "center" }}>
            No members match{q ? ` “${q}”` : ""}.
          </div>
        ) : (
          shown.map((m, i) => (
            <div
              key={m.userId}
              className="ccs-row ccs-up"
              style={{
                animationDelay: `${Math.min(i, 14) * 24}ms`,
                padding: "13px 2px", borderBottom: `1px solid ${C.lineSoft}`,
              }}
            >
              <div className="flex items-center justify-between" style={{ gap: 12 }}>
                <span style={{ minWidth: 0 }}>
                  <span className="flex items-center" style={{ gap: 8, flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}
                    >
                      {m.name}
                    </span>
                    {m.roles.map((r) => (
                      <RoleChip key={r} role={r} />
                    ))}
                    {m.freeAgent && (
                      <span
                        style={{
                          display: "inline-flex", padding: "2px 7px", borderRadius: 5,
                          fontFamily: F.body, fontSize: 9.5, fontWeight: 700, letterSpacing: 0.8,
                          textTransform: "uppercase", color: C.win, border: `1px solid ${C.win}`,
                        }}
                      >
                        Free agent
                      </span>
                    )}
                  </span>
                  {m.teams.length > 0 && (
                    <span style={{ display: "block", fontSize: 12, color: C.inkFaint, marginTop: 4 }}>
                      {m.teams.join(" · ")}
                    </span>
                  )}
                </span>
                <span
                  style={{
                    flexShrink: 0, fontSize: 11, color: C.inkFaint,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  joined {fmt(m.joinedAt)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
