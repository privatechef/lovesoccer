"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

// B7 — a referee manages their own assignment (RLS ra_self).
export async function pickUpMatch(assoc: string, matchId: string): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { error } = await supabase
    .from("referee_assignments")
    .insert({ match_id: matchId, user_id: user.id, status: "accepted" });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/ref`);
  return { ok: true };
}

export async function dropMatch(assoc: string, matchId: string): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { data, error } = await supabase
    .from("referee_assignments")
    .delete()
    .eq("match_id", matchId)
    .eq("user_id", user.id)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/ref`);
  return { ok: true };
}
