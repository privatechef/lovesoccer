import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";

const rowBtn = {
  width: "100%", borderBottom: `1px solid ${C.line}`, textDecoration: "none",
  display: "block", padding: "15px 0",
} as const;
const rowLabel = { fontSize: 11.5, color: C.inkFaint, fontWeight: 500 } as const;
const rowValue = { fontSize: 15, color: C.ink, fontWeight: 500, fontVariantNumeric: "tabular-nums" } as const;

// The association console — home of the Manager surface.
export default async function AdminHub({ params }: { params: Promise<{ assoc: string }> }) {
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

  const { data: leagues } = await supabase
    .from("leagues").select("id").eq("association_id", association.id);
  const leagueIds = (leagues ?? []).map((l) => l.id);
  const nowIso = new Date().toISOString();

  const [{ data: seasons }, { count: members }, { count: requests }, { count: claims }, { count: venues }, { count: unscored }] =
    await Promise.all([
      supabase.from("seasons").select("name").eq("association_id", association.id)
        .eq("is_current", true).order("name"),
      supabase.from("association_members").select("*", { count: "exact", head: true })
        .eq("association_id", association.id).eq("status", "active"),
      supabase.from("membership_requests").select("*", { count: "exact", head: true })
        .eq("association_id", association.id).eq("status", "pending"),
      supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("venues").select("*", { count: "exact", head: true })
        .eq("association_id", association.id),
      supabase.from("matches").select("*", { count: "exact", head: true })
        .in("league_id", leagueIds).eq("status", "scheduled").lt("kickoff_at", nowIso),
    ]);

  const rows: [string, string, string | number, boolean][] = [
    ["Members", `/${association.slug}/admin/members`, members ?? 0, false],
    ["Join requests", `/${association.slug}/admin/requests`, requests ?? 0, (requests ?? 0) > 0],
    ["Claims", `/${association.slug}/admin/claims`, claims ?? 0, (claims ?? 0) > 0],
    ["Venues", `/${association.slug}/admin/venues`, venues ?? 0, false],
    ["Results desk", `/${association.slug}/fixtures`, `${unscored ?? 0} unscored`, false],
  ];

  return (
    <Shell
      name={association.name}
      season={seasons?.[0]?.name ?? ""}
      assoc={{ id: association.id, slug: association.slug }}
      surface="manager"
    >
      <div className="ccs-up">
        <div
          style={{
            fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: C.inkFaint,
            fontWeight: 700, paddingBottom: 8, borderBottom: `1px solid ${C.line}`,
          }}
        >
          Association console
        </div>
        {rows.map(([label, href, value, hot]) => (
          <Link key={label} href={href} className="ccs-tap" style={rowBtn}>
            <div className="flex items-center justify-between">
              <span style={rowLabel}>{label}</span>
              <ChevronRight size={15} color={C.inkFaint} />
            </div>
            <div
              style={{
                ...rowValue, marginTop: 7, fontFamily: F.display, fontWeight: 700,
                color: hot ? C.accent : C.ink,
              }}
            >
              {value}
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
