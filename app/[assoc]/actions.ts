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
