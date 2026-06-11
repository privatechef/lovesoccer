"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateName(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !name) return;
  await supabase.from("profiles").update({ name }).eq("id", user.id);
  revalidatePath("/account");
}

// II.4 — default_association is self-managed; null clears the home.
export async function setHome(formData: FormData) {
  const raw = String(formData.get("association_id") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("profiles")
    .update({ default_association: raw || null })
    .eq("id", user.id);
  revalidatePath("/account");
}
