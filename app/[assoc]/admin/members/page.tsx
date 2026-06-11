import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { C } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../shell";
import { MembersDirectory, type MemberRow } from "./members-directory";

// Manager-only members directory: everyone in the association, with their
// roles, teams, free-agent state — searchable, filterable, sortable.
export default async function MembersPage({ params }: { params: Promise<{ assoc: string }> }) {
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

  const [{ data: seasons }, { data: members }, { data: leagues }] = await Promise.all([
    supabase.from("seasons").select("name").eq("association_id", association.id)
      .eq("is_current", true).order("name"),
    supabase
      .from("association_members")
      .select("user_id, joined_at, status, player:profiles!association_members_user_id_fkey(name)")
      .eq("association_id", association.id)
      .eq("status", "active"),
    supabase.from("leagues").select("id").eq("association_id", association.id),
  ]);
  const leagueIds = (leagues ?? []).map((l) => l.id);

  const [{ data: teams }, { data: allGrants }, { data: freeAgents }, { data: rostered }] =
    await Promise.all([
      leagueIds.length
        ? supabase.from("teams").select("id, name, league_id").in("league_id", leagueIds)
        : Promise.resolve({ data: [] as { id: string; name: string; league_id: string }[] }),
      supabase.from("role_grants").select("user_id, role, scope_type, scope_id"),
      supabase.from("free_agents").select("user_id, active")
        .eq("association_id", association.id).eq("active", true),
      supabase.from("team_players").select("user_id, team_id").not("user_id", "is", null),
    ]);

  const teamById = new Map((teams ?? []).map((t) => [t.id, t.name]));
  const memberIds = new Set((members ?? []).map((m) => m.user_id));
  const fa = new Set((freeAgents ?? []).map((f) => f.user_id));

  const rows: MemberRow[] = (members ?? []).map((m) => {
    const grants = (allGrants ?? []).filter(
      (g) =>
        g.user_id === m.user_id &&
        ((g.scope_type === "association" && g.scope_id === association.id) ||
          (g.scope_type === "league" && leagueIds.includes(g.scope_id)) ||
          (g.scope_type === "team" && teamById.has(g.scope_id)))
    );
    const roles = [...new Set(grants.map((g) => g.role))];
    const teamNames = [
      ...new Set([
        ...grants.filter((g) => g.scope_type === "team").map((g) => teamById.get(g.scope_id)!),
        ...(rostered ?? [])
          .filter((r) => r.user_id === m.user_id && teamById.has(r.team_id))
          .map((r) => teamById.get(r.team_id)!),
      ]),
    ];
    return {
      userId: m.user_id,
      name: m.player?.name || "Unnamed member",
      joinedAt: m.joined_at,
      roles,
      teams: teamNames,
      freeAgent: fa.has(m.user_id),
    };
  });
  void memberIds;

  return (
    <Shell
      name={association.name}
      season={seasons?.[0]?.name ?? ""}
      assoc={{ id: association.id, slug: association.slug }}
      surface="manager"
    >
      <div className="ccs-up">
        <Link
          href={`/${association.slug}/admin`}
          className="ccs-tap flex items-center"
          style={{ gap: 6, color: C.inkSoft, fontSize: 13, fontWeight: 600, textDecoration: "none" }}
        >
          <ArrowLeft size={15} /> Console
        </Link>
        <MembersDirectory rows={rows} />
      </div>
    </Shell>
  );
}
