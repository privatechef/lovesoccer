"use client";

import { createBrowserClient } from "@supabase/ssr";
import { requireEnv } from "./env";
import type { Database } from "./database.types";

export function createClient() {
  return createBrowserClient<Database>(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  );
}
