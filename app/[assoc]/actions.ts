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
