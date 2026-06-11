"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

export async function createVenue(assoc: string, assocId: string, formData: FormData): Promise<Result> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { ok: false, error: "Name required" };
  const supabase = await createClient();
  const { error } = await supabase.from("venues").insert({
    association_id: assocId,
    name,
    address: String(formData.get("address") ?? "").trim() || null,
    note: String(formData.get("note") ?? "").trim() || null,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/admin/venues`);
  return { ok: true };
}

export async function updateVenue(assoc: string, venueId: string, formData: FormData): Promise<Result> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { ok: false, error: "Name required" };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("venues")
    .update({
      name,
      address: String(formData.get("address") ?? "").trim() || null,
      note: String(formData.get("note") ?? "").trim() || null,
    })
    .eq("id", venueId)
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/admin/venues`);
  return { ok: true };
}

export async function deleteVenue(assoc: string, venueId: string): Promise<Result> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("venues").delete().eq("id", venueId).select("id");
  if (error)
    return {
      ok: false,
      error: error.code === "23503" ? "In use by matches — reassign them first" : error.message,
    };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/admin/venues`);
  return { ok: true };
}
