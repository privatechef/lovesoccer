"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// All writes go through the user's session client — RLS is the gate (§10.4).
// Updates use .select() so a policy denial (0 rows) surfaces as an error
// instead of silently succeeding.

type Result = { ok: true } | { ok: false; error: string };

export async function logEvent(
  assoc: string,
  matchId: string,
  type: "goal" | "own_goal" | "yellow" | "red",
  teamId: string,
  minute: number | null,
  playerName: string | null = null
): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase.from("match_events").insert({
    match_id: matchId,
    type,
    team_id: teamId,
    minute,
    player_name: playerName,
    created_by: user?.id ?? null,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/ref/match/${matchId}`);
  return { ok: true };
}

export async function updateEventMinute(
  assoc: string,
  matchId: string,
  eventId: string,
  minute: number | null
): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("match_events").update({ minute }).eq("id", eventId).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/ref/match/${matchId}`);
  return { ok: true };
}

export async function deleteEvent(assoc: string, matchId: string, eventId: string): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("match_events").delete().eq("id", eventId).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/ref/match/${matchId}`);
  return { ok: true };
}

// MASTER §6: the referee submits; a manager confirms before it's official.
export async function finishMatch(
  assoc: string,
  matchId: string,
  homeScore: number,
  awayScore: number
): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_result", {
    _match: matchId,
    _home: homeScore,
    _away: awayScore,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/match/${matchId}`);
  revalidatePath(`/${assoc}/ref/match/${matchId}`);
  return { ok: true };
}
