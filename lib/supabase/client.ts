"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

// NEXT_PUBLIC_* vars are inlined into the client bundle only when accessed
// statically — a dynamic process.env[name] lookup is undefined in the browser.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function createClient() {
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in the client bundle"
    );
  }
  return createBrowserClient<Database>(url, anonKey);
}
