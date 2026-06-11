import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Chicago" });

// Milestone 8 — free-agent market. RLS (fa_member_read) scopes the list to
// members; anonymous visitors see the empty state.
export default async function FreeAgentsPage({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const [{ data: seasons }, { data: agents }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase
      .from("free_agents")
      .select("id, note, created_at, player:profiles!free_agents_user_id_fkey(name)")
      .eq("association_id", association.id)
      .eq("active", true)
      .order("created_at"),
  ]);

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="player">
      <div className="ccs-up">
        <Link
          href={`/${association.slug}`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Home
        </Link>
        <div
          style={{
            fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint,
            fontWeight: 700, marginTop: 18, paddingBottom: 8, borderBottom: `1px solid ${C.line}`,
          }}
        >
          Free agents · {agents?.length ?? 0}
        </div>
        {(agents ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "18px 0", textAlign: "center", lineHeight: 1.6 }}>
            No free agents listed — members can opt in from the association home.
          </div>
        ) : (
          (agents ?? []).map((a) => (
            <div key={a.id} style={{ padding: "12px 2px", borderBottom: `1px solid ${C.lineSoft}` }}>
              <div className="flex items-baseline justify-between" style={{ gap: 10 }}>
                <span style={{ fontFamily: F.display, fontWeight: 700, fontSize: 15, color: C.ink }}>
                  {a.player?.name || "Unnamed player"}
                </span>
                <span style={{ fontSize: 11, color: C.inkFaint, flexShrink: 0 }}>
                  since {a.created_at ? fmt(a.created_at) : "—"}
                </span>
              </div>
              {a.note && (
                <div style={{ fontSize: 12.5, color: C.inkSoft, marginTop: 3, lineHeight: 1.5 }}>{a.note}</div>
              )}
            </div>
          ))
        )}
      </div>
    </Shell>
  );
}
