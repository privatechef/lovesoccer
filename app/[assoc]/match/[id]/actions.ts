"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// B4 — a user sets their own availability. RLS rsvp_self is the gate.
export async function setRsvp(
  assoc: string,
  matchId: string,
  status: "in" | "maybe" | "out"
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in to RSVP" };
  const { error } = await supabase
    .from("rsvps")
    .upsert(
      { match_id: matchId, user_id: user.id, status, updated_at: new Date().toISOString() },
      { onConflict: "match_id,user_id" }
    );
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/match/${matchId}`);
  return { ok: true };
}

// MASTER §6 — a manager makes a submitted result official (RPC re-checks role).
export async function confirmResult(
  assoc: string,
  matchId: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("confirm_result", { _match: matchId });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/match/${matchId}`);
  revalidatePath(`/${assoc}/table`);
  return { ok: true };
}

// Milestone 6 — league/assoc managers set the game's place and time
// (match_write policy gates). kickoff arrives as a Chicago-local
// datetime-local string; the season runs entirely in CDT (-05:00).
export async function setMatchDetails(
  assoc: string,
  matchId: string,
  venueId: string | null,
  kickoffLocal: string | null
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const patch: { venue_id: string | null; kickoff_at?: string } = { venue_id: venueId };
  if (kickoffLocal) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(kickoffLocal))
      return { ok: false, error: "Invalid kickoff time" };
    patch.kickoff_at = `${kickoffLocal.slice(0, 16)}:00-05:00`;
  }
  const { data, error } = await supabase
    .from("matches").update(patch).eq("id", matchId).select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/match/${matchId}`);
  revalidatePath(`/${assoc}/fixtures`);
  return { ok: true };
}

export async function disputeResult(
  assoc: string,
  matchId: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("dispute_result", { _match: matchId });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/match/${matchId}`);
  return { ok: true };
}
