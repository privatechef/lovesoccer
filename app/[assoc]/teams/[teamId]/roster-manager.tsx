"use client";

import { useRef, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { C, F } from "@/lib/design";
import { addPlayer, removePlayer } from "./actions";

// Inline roster maintenance for team managers (unclaimed names; user linking
// comes with the claims milestone).
export function RosterManager({
  assoc,
  teamId,
  players,
}: {
  assoc: string;
  teamId: string;
  players: { id: string; display_name: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Something went wrong");
    });
  };

  return (
    <div>
      {players.map((p) => (
        <div
          key={p.id}
          className="flex items-center justify-between"
          style={{ padding: "10px 2px", borderBottom: `1px solid ${C.lineSoft}` }}
        >
          <span style={{ fontFamily: F.display, fontWeight: 500, fontSize: 14.5, color: C.ink }}>
            {p.display_name}
          </span>
          <button
            onClick={() => run(() => removePlayer(assoc, teamId, p.id))}
            disabled={pending}
            aria-label={`Remove ${p.display_name}`}
            className="ccs-tap"
            style={{
              background: "none", border: "none", cursor: "pointer", color: C.cut,
              fontSize: 17, lineHeight: 1, padding: "0 4px",
            }}
          >
            ×
          </button>
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const name = inputRef.current?.value ?? "";
          if (!name.trim()) return;
          run(async () => {
            const r = await addPlayer(assoc, teamId, name);
            if (r.ok && inputRef.current) inputRef.current.value = "";
            return r;
          });
        }}
        className="flex items-center"
        style={{ gap: 8, marginTop: 12 }}
      >
        <input
          ref={inputRef}
          placeholder="Add a player…"
          className="ccs-in"
          style={{
            flex: 1, fontFamily: F.body, padding: "10px 13px", borderRadius: 10,
            border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={pending}
          className="ccs-tap flex items-center"
          style={{
            gap: 5, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
            fontFamily: F.display, fontWeight: 700, fontSize: 13, padding: "10px 14px",
            borderRadius: 10, opacity: pending ? 0.6 : 1,
          }}
        >
          <Plus size={14} /> Add
        </button>
      </form>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
