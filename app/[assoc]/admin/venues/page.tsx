import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { VenueEditor } from "./venue-editor";

// Milestone 6 — venue CRUD, association-manager gated (venue_write RLS enforces).
export default async function VenuesAdminPage({ params }: { params: Promise<{ assoc: string }> }) {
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

  const [{ data: seasons }, { data: venues }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase.from("venues").select("id, name, address, note")
      .eq("association_id", association.id).order("name"),
  ]);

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
        <div
          style={{
            fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint,
            fontWeight: 700, marginTop: 18, paddingBottom: 8, borderBottom: `1px solid ${C.line}`,
          }}
        >
          Venues · {venues?.length ?? 0}
        </div>
        <VenueEditor assoc={association.slug} assocId={association.id} venues={venues ?? []} />
      </div>
    </Shell>
  );
}
