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
