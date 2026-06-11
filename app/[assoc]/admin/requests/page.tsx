import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { RequestRow } from "./request-row";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Chicago" });

// II.5 manager console — association_manager only; everyone else gets a 404.
// RLS is the real gate (mr_manager_read/decide + the approve RPC); this check
// just keeps the surface invisible.
export default async function RequestsPage({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();
  const { data: grant } = await supabase
    .from("role_grants")
    .select("id")
    .eq("user_id", user.id)
    .eq("role", "association_manager")
    .eq("scope_type", "association")
    .eq("scope_id", association.id)
    .maybeSingle();
  if (!grant) notFound();

  const [{ data: seasons }, { data: requests }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase
      .from("membership_requests")
      .select("id, message, created_at, player:profiles!membership_requests_player_id_fkey(name)")
      .eq("association_id", association.id)
      .eq("status", "pending")
      .order("created_at"),
  ]);

  const eyebrow = {
    fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint, fontWeight: 700,
  } as const;

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="manager">
      <div className="ccs-up">
        <Link
          href={`/${association.slug}`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Home
        </Link>
        <div style={{ ...eyebrow, marginTop: 18, paddingBottom: 8, borderBottom: `1px solid ${C.line}` }}>
          Join requests · {requests?.length ?? 0} pending
        </div>
        {(requests ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "18px 0", textAlign: "center" }}>
            No pending requests.
          </div>
        ) : (
          (requests ?? []).map((r) => (
            <RequestRow
              key={r.id}
              assoc={association.slug}
              requestId={r.id}
              name={r.player?.name || "Unnamed player"}
              message={r.message}
              filedAt={fmt(r.created_at)}
            />
          ))
        )}
      </div>
    </Shell>
  );
}
