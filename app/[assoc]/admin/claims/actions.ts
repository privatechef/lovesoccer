"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

export async function approveClaim(assoc: string, claimId: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_claim", { _claim_id: claimId });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/admin/claims`);
  return { ok: true };
}

export async function declineClaim(assoc: string, claimId: string): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("claims")
    .update({ status: "declined", resolved_by: user?.id ?? null, resolved_at: new Date().toISOString() })
    .eq("id", claimId)
    .eq("status", "pending")
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/admin/claims`);
  return { ok: true };
}
