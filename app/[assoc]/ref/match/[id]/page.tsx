import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../../../shell";
import { RefConsole } from "./ref-console";

export default async function RefMatchPage({
  params,
}: {
  params: Promise<{ assoc: string; id: string }>;
}) {
  const { assoc, id } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: match } = await supabase
    .from("matches")
    .select(
      `id, status, result_status, matchweek, home_score, away_score, kickoff_at,
       league:leagues!inner(id, name, association_id, season:seasons(name)),
       home:teams!matches_home_team_id_fkey(id, name),
       away:teams!matches_away_team_id_fkey(id, name),
       venue:venues(name)`
    )
    .eq("id", id)
    .single();
  if (!match || match.league.association_id !== association.id) notFound();

  const [{ data: events }, { data: roster }] = await Promise.all([
    supabase
      .from("match_events")
      .select("id, type, team_id, minute, player_name, created_at")
      .eq("match_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("team_players")
      .select("team_id, display_name")
      .in("team_id", [match.home.id, match.away.id])
      .order("display_name"),
  ]);

  // matches_events.type is constrained by a DB check, not an enum — narrow here.
  const eventRows = (events ?? [])
    .filter((e): e is typeof e & { type: "goal" | "yellow" | "red" } =>
      e.type === "goal" || e.type === "yellow" || e.type === "red"
    )
    .map(({ id, type, team_id, minute, player_name }) => ({ id, type, team_id, minute, player_name }));

  const rosters: Record<string, string[]> = {};
  for (const p of roster ?? []) {
    (rosters[p.team_id] = rosters[p.team_id] ?? []).push(p.display_name);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <Shell name={association.name} season={match.league.season?.name ?? ""} assoc={{ id: association.id, slug: association.slug }} surface="referee">
      <RefConsole
        assoc={association.slug}
        match={{
          id: match.id,
          status: match.status,
          resultStatus: match.result_status,
          matchweek: match.matchweek,
          venue: match.venue?.name ?? null,
          home: match.home,
          away: match.away,
        }}
        initialEvents={eventRows}
        rosters={rosters}
        signedIn={!!user}
      />
    </Shell>
  );
}
