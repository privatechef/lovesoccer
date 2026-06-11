import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { ClaimRow } from "./claim-row";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Chicago" });

// Milestone 5 — claims console. RLS claim_read scopes the list to claims this
// manager can resolve; the page gate just keeps the surface invisible.
export default async function ClaimsPage({ params }: { params: Promise<{ assoc: string }> }) {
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
    .from("role_grants").select("id").eq("user_id", user.id)
    .eq("role", "association_manager").eq("scope_type", "association")
    .eq("scope_id", association.id).maybeSingle();
  if (!grant) notFound();

  const [{ data: seasons }, { data: claims }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase
      .from("claims")
      .select("id, role, scope_type, scope_id, contact, created_at, claimant:profiles!claims_claimant_id_fkey(name)")
      .eq("status", "pending")
      .order("created_at"),
  ]);

  // resolve team-scope names (the only claimable scope in the UI today)
  const teamIds = (claims ?? []).filter((c) => c.scope_type === "team").map((c) => c.scope_id);
  const { data: teams } = teamIds.length
    ? await supabase.from("teams").select("id, name").in("id", teamIds)
    : { data: [] as { id: string; name: string }[] };
  const teamName = new Map((teams ?? []).map((t) => [t.id, t.name]));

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
          Claims · {claims?.length ?? 0} pending
        </div>
        {(claims ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: C.inkFaint, padding: "18px 0", textAlign: "center" }}>
            No pending claims.
          </div>
        ) : (
          (claims ?? []).map((c) => (
            <ClaimRow
              key={c.id}
              assoc={association.slug}
              claimId={c.id}
              claimant={c.claimant?.name || "Unnamed"}
              role={c.role}
              scopeName={c.scope_type === "team" ? teamName.get(c.scope_id) ?? "team" : c.scope_type}
              contact={c.contact}
              filedAt={fmt(c.created_at)}
            />
          ))
        )}
      </div>
    </Shell>
  );
}
