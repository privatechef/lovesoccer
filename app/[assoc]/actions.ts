"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// II.4 — one-tap "make this my home". default_association is self-managed
// (profiles_self_update RLS).
export async function makeHome(assocId: string, slug: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("profiles").update({ default_association: assocId }).eq("id", user.id);
  revalidatePath(`/${slug}`);
}

// Milestone 8 — self-managed free-agent listing (RLS fa_self).
export async function setFreeAgent(
  assocId: string,
  slug: string,
  active: boolean
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { error } = await supabase
    .from("free_agents")
    .upsert(
      { user_id: user.id, association_id: assocId, active },
      { onConflict: "user_id,association_id" }
    );
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${slug}`);
  revalidatePath(`/${slug}/free-agents`);
  return { ok: true };
}

// II.5 — a player files a join request (RLS mr_self_insert).
export async function requestJoin(
  assocId: string,
  slug: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sign in first" };
  const { error } = await supabase
    .from("membership_requests")
    .insert({ association_id: assocId, player_id: user.id });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${slug}`);
  return { ok: true };
}
