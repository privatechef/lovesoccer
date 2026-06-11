"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

// Roster writes ride the tp_manager_write policy (team/league/assoc managers).
export async function addPlayer(assoc: string, teamId: string, name: string): Promise<Result> {
  const display_name = name.trim();
  if (!display_name) return { ok: false, error: "Name required" };
  const supabase = await createClient();
  const { error } = await supabase.from("team_players").insert({ team_id: teamId, display_name });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/teams/${teamId}`);
  return { ok: true };
}

export async function removePlayer(assoc: string, teamId: string, playerId: string): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_players").delete().eq("id", playerId).eq("team_id", teamId).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/teams/${teamId}`);
  return { ok: true };
}
