"use client";

import { useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { fileClaim } from "./actions";

// "This team has no manager — is it yours?" One claim, reviewed by the association.
export function ClaimTeam({ assoc, teamId, teamName }: { assoc: string; teamId: string; teamName: string }) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div
      style={{
        marginTop: 18, border: `1px solid ${C.line}`, background: "#FAFAF7",
        borderRadius: 14, padding: "14px 15px",
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700 }}>
        No manager yet
      </div>
      {open ? (
        <div style={{ marginTop: 10 }}>
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="How can the league reach you? (phone / email)"
            className="ccs-in w-full"
            style={{
              fontFamily: F.body, padding: "11px 13px", borderRadius: 10,
              border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
            }}
          />
          <button
            onClick={() =>
              startTransition(async () => {
                const r = await fileClaim(assoc, teamId, contact);
                if (!r.ok) setError(r.error ?? "Something went wrong");
              })
            }
            disabled={pending}
            className="ccs-tap w-full"
            style={{
              marginTop: 10, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
              fontFamily: F.display, fontWeight: 700, fontSize: 13.5, padding: "12px 0",
              borderRadius: 11, opacity: pending ? 0.6 : 1,
            }}
          >
            File the claim
          </button>
          {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
        </div>
      ) : (
        <div className="flex items-center justify-between" style={{ gap: 12, marginTop: 6 }}>
          <span style={{ fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5 }}>
            Run {teamName}? Claim it and the association will review.
          </span>
          <button
            onClick={() => setOpen(true)}
            className="ccs-tap"
            style={{
              flexShrink: 0, background: C.ink, color: "#fff", border: "none", cursor: "pointer",
              fontFamily: F.display, fontWeight: 700, fontSize: 12.5, padding: "9px 14px", borderRadius: 10,
            }}
          >
            Claim this team
          </button>
        </div>
      )}
    </div>
  );
}
