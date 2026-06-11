"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { C, F } from "@/lib/design";
import { createVenue, deleteVenue, updateVenue } from "./actions";

type Venue = { id: string; name: string; address: string | null; note: string | null };

const inputStyle = {
  width: "100%", fontFamily: F.body, padding: "10px 13px", borderRadius: 10,
  border: `1px solid ${C.line}`, color: C.ink, background: "#fff", outline: "none",
  marginBottom: 8,
} as const;

function VenueForm({
  initial,
  onSubmit,
  submitLabel,
  pending,
}: {
  initial?: Venue;
  onSubmit: (fd: FormData) => void;
  submitLabel: string;
  pending: boolean;
}) {
  return (
    <form action={onSubmit}>
      <input name="name" defaultValue={initial?.name ?? ""} placeholder="Venue name" className="ccs-in" style={inputStyle} />
      <input name="address" defaultValue={initial?.address ?? ""} placeholder="Street address" className="ccs-in" style={inputStyle} />
      <input name="note" defaultValue={initial?.note ?? ""} placeholder="Note — “Field 3 · parking off Marconi”" className="ccs-in" style={inputStyle} />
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
        {submitLabel}
      </button>
    </form>
  );
}

export function VenueEditor({ assoc, assocId, venues }: { assoc: string; assocId: string; venues: Venue[] }) {
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) => {
    setError(null);
    startTransition(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "Something went wrong");
      else after?.();
    });
  };

  return (
    <div>
      {venues.map((v) =>
        editing === v.id ? (
          <div key={v.id} style={{ padding: "13px 0", borderBottom: `1px solid ${C.lineSoft}` }}>
            <VenueForm
              initial={v}
              pending={pending}
              submitLabel="Save"
              onSubmit={(fd) => run(() => updateVenue(assoc, v.id, fd), () => setEditing(null))}
            />
            <button onClick={() => setEditing(null)} className="ccs-tap" style={{ marginTop: 6, background: "none", border: "none", cursor: "pointer", fontSize: 12, color: C.inkFaint, fontFamily: F.body, fontWeight: 600 }}>
              Cancel
            </button>
          </div>
        ) : (
          <div key={v.id} className="flex items-center justify-between" style={{ padding: "13px 2px", borderBottom: `1px solid ${C.lineSoft}`, gap: 12 }}>
            <span style={{ minWidth: 0 }}>
              <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>{v.name}</span>
              {v.address && <span style={{ display: "block", fontSize: 12, color: C.inkSoft, marginTop: 2 }}>{v.address}</span>}
              {v.note && <span style={{ display: "block", fontSize: 11.5, color: C.inkFaint, marginTop: 2 }}>{v.note}</span>}
            </span>
            <span className="flex items-center" style={{ gap: 10, flexShrink: 0 }}>
              <button onClick={() => setEditing(v.id)} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700, color: C.inkSoft, fontFamily: F.body }}>
                Edit
              </button>
              <button onClick={() => run(() => deleteVenue(assoc, v.id))} className="ccs-tap" style={{ background: "none", border: "none", cursor: "pointer", color: C.cut, fontSize: 17, lineHeight: 1 }}>
                ×
              </button>
            </span>
          </div>
        )
      )}
      <div style={{ marginTop: 16 }}>
        {adding ? (
          <VenueForm
            pending={pending}
            submitLabel="Add venue"
            onSubmit={(fd) => run(() => createVenue(assoc, assocId, fd), () => setAdding(false))}
          />
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="ccs-tap flex items-center"
            style={{
              gap: 6, background: "#fff", border: `1px solid ${C.line}`, cursor: "pointer",
              fontFamily: F.display, fontWeight: 700, fontSize: 13, color: C.ink,
              padding: "11px 16px", borderRadius: 11,
            }}
          >
            <Plus size={14} /> New venue
          </button>
        )}
      </div>
      {error && <div style={{ marginTop: 10, fontSize: 12, color: C.loss }}>{error}</div>}
    </div>
  );
}
