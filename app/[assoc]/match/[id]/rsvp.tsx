"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { C, F } from "@/lib/design";
import { setRsvp } from "./actions";

const STATUS_LABEL = { in: "In", maybe: "Maybe", out: "Out" } as const;
type Status = keyof typeof STATUS_LABEL;

// Prototype HomeView RSVP segment, ported from its inverted hero panel:
// active = semantic fill (win/draw/loss), inactive = #3F3F46 border on ink.
export function RsvpPanel({
  assoc,
  matchId,
  mine,
  counts,
  signedIn,
}: {
  assoc: string;
  matchId: string;
  mine: Status | null;
  counts: { in: number; maybe: number; out: number };
  signedIn: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const myStatus: Status | "none" = mine ?? "none";

  const pick = (s: Status) => {
    setError(null);
    startTransition(async () => {
      const r = await setRsvp(assoc, matchId, s);
      if (!r.ok) setError(r.error ?? "Something went wrong");
    });
  };

  return (
    <div
      style={{
        marginTop: 26, position: "relative", overflow: "hidden",
        background: C.ink, borderRadius: 18, padding: "17px 18px 15px", color: "#fff",
      }}
    >
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: C.accent }} />
      <div className="flex items-center" style={{ gap: 7, marginBottom: 11 }}>
        {myStatus === "none" && (
          <span style={{ width: 7, height: 7, borderRadius: 9, background: C.accent, flexShrink: 0 }} />
        )}
        <span style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
          {!signedIn
            ? "Playing in this one?"
            : myStatus === "none"
            ? "You haven’t RSVP’d"
            : `You’re ${STATUS_LABEL[myStatus].toLowerCase()}`}
        </span>
      </div>
      {signedIn ? (
        <div className="flex" style={{ gap: 8 }}>
          {(["in", "maybe", "out"] as Status[]).map((sv) => {
            const on = myStatus === sv;
            const fill = { in: C.win, maybe: C.draw, out: C.loss }[sv];
            return (
              <button
                key={sv}
                onClick={() => pick(sv)}
                disabled={pending}
                className="ccs-tap ccs-seg"
                style={{
                  flex: 1, padding: "11px 0", borderRadius: 9, cursor: "pointer",
                  fontFamily: F.body, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.3,
                  border: `1px solid ${on ? fill : "#3F3F46"}`,
                  background: on ? fill : "transparent", color: on ? "#fff" : "#D4D4D8",
                }}
              >
                {STATUS_LABEL[sv]}
              </button>
            );
          })}
        </div>
      ) : (
        <Link
          href={`/login?next=/${assoc}/match/${matchId}`}
          className="ccs-tap"
          style={{
            display: "block", textAlign: "center", padding: "11px 0", borderRadius: 9,
            border: "1px solid #3F3F46", color: "#D4D4D8", textDecoration: "none",
            fontFamily: F.body, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.3,
          }}
        >
          Sign in to RSVP
        </Link>
      )}
      <div className="flex items-center justify-between" style={{ marginTop: 13 }}>
        <span style={{ fontSize: 12, color: "#A1A1AA" }}>
          {counts.in} in{counts.maybe > 0 ? ` · ${counts.maybe} maybe` : ""}
          {counts.out > 0 ? ` · ${counts.out} out` : ""}
        </span>
        {error && <span style={{ fontSize: 12, color: "#FF6452", fontWeight: 700 }}>{error}</span>}
      </div>
    </div>
  );
}
