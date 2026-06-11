"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { setMatchDetails, setMatchStatus } from "./actions";

// Milestone 6 — organizer panel: assign the venue and kickoff.
export function MatchAdmin({
  assoc,
  matchId,
  venues,
  currentVenueId,
  currentKickoffLocal,
}: {
  assoc: string;
  matchId: string;
  venues: { id: string; name: string }[];
  currentVenueId: string | null;
  currentKickoffLocal: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [venueId, setVenueId] = useState(currentVenueId ?? "");
  const [kickoff, setKickoff] = useState(currentKickoffLocal ?? "");
  const [error, setError] = useState<string | null>(null);
  const [savedTick, setSavedTick] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="ccs-tap"
        style={{
          marginTop: 14, background: "none", border: "none", cursor: "pointer", padding: 0,
          fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase",
          color: C.inkFaint, fontFamily: F.body, fontWeight: 600, display: "block",
          marginLeft: "auto", marginRight: "auto",
        }}
      >
        Edit venue / kickoff
      </button>
    );
  }

  return (
    <div
      style={{
        marginTop: 16, border: `1px solid ${C.line}`, background: "#FAFAF7",
        borderRadius: 14, padding: "14px 15px",
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 }}>
        Match admin
      </div>
      <select
        value={venueId}
        onChange={(e) => setVenueId(e.target.value)}
        className="ccs-in w-full"
        style={{
          marginTop: 10, fontFamily: F.body, padding: "10px 13px", borderRadius: 10,
          border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
        }}
      >
        <option value="">No venue</option>
        {venues.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        value={kickoff}
        onChange={(e) => setKickoff(e.target.value)}
        className="ccs-in w-full"
        style={{
          marginTop: 8, fontFamily: F.body, padding: "10px 13px", borderRadius: 10,
          border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
        }}
      />
      <div className="flex items-center" style={{ gap: 10, marginTop: 10 }}>
        <button
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const r = await setMatchDetails(assoc, matchId, venueId || null, kickoff || null);
              if (!r.ok) setError(r.error ?? "Something went wrong");
              else {
                setSavedTick(true);
                setTimeout(() => setSavedTick(false), 1800);
              }
            });
          }}
          disabled={pending}
          className="ccs-tap"
          style={{
            background: C.ink, color: "#fff", border: "none", cursor: "pointer",
            fontFamily: F.display, fontWeight: 700, fontSize: 13, padding: "10px 18px",
            borderRadius: 10, opacity: pending ? 0.6 : 1,
          }}
        >
          {savedTick ? "Saved ✓" : "Save"}
        </button>
        <button
          onClick={() => setOpen(false)}
          className="ccs-tap"
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: C.inkFaint, fontFamily: F.body, fontWeight: 600 }}
        >
          Close
        </button>
      </div>

      {/* status controls — postpone / forfeit / restore (blocked once final) */}
      <div
        className="flex"
        style={{ gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.lineSoft}`, flexWrap: "wrap" }}
      >
        {(
          [
            ["postponed", "Postpone"],
            ["forfeit_home", "Forfeit · home 3–0"],
            ["forfeit_away", "Forfeit · away 3–0"],
            ["scheduled", "Back to scheduled"],
          ] as const
        ).map(([action, label]) => (
          <button
            key={action}
            onClick={() => {
              setError(null);
              startTransition(async () => {
                const r = await setMatchStatus(assoc, matchId, action);
                if (!r.ok) setError(r.error ?? "Something went wrong");
              });
            }}
            disabled={pending}
            className="ccs-tap"
            style={{
              background: "#fff", color: action.startsWith("forfeit") ? C.loss : C.inkSoft,
              border: `1px solid ${C.line}`, cursor: "pointer", fontFamily: F.body,
              fontWeight: 600, fontSize: 12, padding: "8px 12px", borderRadius: 9,
              opacity: pending ? 0.6 : 1,
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
