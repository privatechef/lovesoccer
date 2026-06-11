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

// Milestone 8 — team chat post (RLS msg_member_write: members, as themselves).
export async function postMessage(assoc: string, teamId: string, body: string): Promise<Result> {
  const text = body.trim();
  if (!text) return { ok: false, error: "Empty message" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { data: profile } = await supabase
    .from("profiles").select("name").eq("id", user.id).single();
  const { error } = await supabase.from("messages").insert({
    team_id: teamId,
    user_id: user.id,
    body: text.slice(0, 1000),
    author_name: profile?.name || (user.email ?? "Member"),
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/teams/${teamId}`);
  return { ok: true };
}

// Milestone 5 — file a team_manager claim (RLS claim_insert; approval via RPC).
export async function fileClaim(assoc: string, teamId: string, contact: string): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { error } = await supabase.from("claims").insert({
    claimant_id: user.id,
    role: "team_manager",
    scope_type: "team",
    scope_id: teamId,
    contact: contact.trim() || null,
  });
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
