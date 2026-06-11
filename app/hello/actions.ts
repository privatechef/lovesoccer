"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const safe = (p: string | null | undefined) =>
  p && p.startsWith("/") && !p.startsWith("//") ? p : "/landing";

export async function setName(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const then = safe(String(formData.get("then") ?? ""));
  if (name) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("profiles").update({ name }).eq("id", user.id);
    }
  }
  redirect(then);
}

export async function skipName(formData: FormData) {
  const then = safe(String(formData.get("then") ?? ""));
  const cookieStore = await cookies();
  // II.2 — skippable, and never nag again.
  cookieStore.set("ls_hello_skipped", "1", { maxAge: 60 * 60 * 24 * 365, path: "/" });
  redirect(then);
}
