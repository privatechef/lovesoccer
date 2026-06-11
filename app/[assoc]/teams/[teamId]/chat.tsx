"use client";

import { useRef, useState, useTransition } from "react";
import { C, F } from "@/lib/design";
import { postMessage } from "./actions";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    timeZone: "America/Chicago",
  });

// Milestone 8 — team chat (members only; RLS msg_member_*).
export function TeamChat({
  assoc,
  teamId,
  messages,
  myName,
}: {
  assoc: string;
  teamId: string;
  messages: { id: string; body: string; created_at: string; author: string }[];
  myName: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      {messages.length === 0 ? (
        <div style={{ fontSize: 13, color: C.inkFaint, padding: "14px 0", textAlign: "center" }}>
          Nothing yet — say hello.
        </div>
      ) : (
        messages.map((m) => (
          <div key={m.id} style={{ padding: "10px 2px", borderBottom: `1px solid ${C.lineSoft}` }}>
            <div className="flex items-baseline justify-between" style={{ gap: 10 }}>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 12.5, color: C.ink }}>
                {m.author}
              </span>
              <span style={{ fontSize: 10.5, color: C.inkFaint, flexShrink: 0 }}>{fmt(m.created_at)}</span>
            </div>
            <div style={{ fontSize: 13.5, color: C.inkSoft, marginTop: 3, lineHeight: 1.5, overflowWrap: "anywhere" }}>
              {m.body}
            </div>
          </div>
        ))
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const body = inputRef.current?.value ?? "";
          if (!body.trim()) return;
          setError(null);
          startTransition(async () => {
            const r = await postMessage(assoc, teamId, body);
            if (!r.ok) setError(r.error ?? "Something went wrong");
            else if (inputRef.current) inputRef.current.value = "";
          });
        }}
        className="flex items-center"
        style={{ gap: 8, marginTop: 12 }}
      >
        <input
          ref={inputRef}
          placeholder={`Message as ${myName}…`}
          maxLength={1000}
          className="ccs-in"
          style={{
            flex: 1, fontFamily: F.body, padding: "10px 13px", borderRadius: 10,
            border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={pending}
          className="ccs-tap"
          style={{
            background: C.ink, color: "#fff", border: "none", cursor: "pointer",
            fontFamily: F.display, fontWeight: 700, fontSize: 13, padding: "10px 16px",
            borderRadius: 10, opacity: pending ? 0.6 : 1,
          }}
        >
          Send
        </button>
      </form>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
