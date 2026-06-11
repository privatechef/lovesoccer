"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: boolean; error?: string };

// Approval grants membership → SECURITY DEFINER RPC (checks association_manager).
export async function approveRequest(assoc: string, requestId: string): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_membership_request", { _request: requestId });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/${assoc}/admin/requests`);
  return { ok: true };
}

// Decline is a plain status update, gated by the mr_manager_decide policy.
export async function declineRequest(assoc: string, requestId: string): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("membership_requests")
    .update({ status: "declined", decided_by: user?.id ?? null, decided_at: new Date().toISOString() })
    .eq("id", requestId)
    .eq("status", "pending")
    .select("id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Not permitted" };
  revalidatePath(`/${assoc}/admin/requests`);
  return { ok: true };
}
