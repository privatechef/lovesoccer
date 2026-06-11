// Admin bootstrap (brief §6): create a user via the Admin API (if needed), then
// grant manager/referee/team-manager/player roles on CCS.
// Run: node --env-file=.env.local scripts/grant-roles.mjs [email]
// Reads SUPABASE_SERVICE_ROLE_KEY from env — server-side only, never committed.
import { createClient } from "@supabase/supabase-js";

const EMAIL = process.argv[2] || "martin@lovesoccer.app";
const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// 1. Create (or find) the auth user — the on_auth_user_created trigger writes profiles.
let userId;
const created = await admin.auth.admin.createUser({
  email: EMAIL,
  email_confirm: true,
  user_metadata: { name: "Martin Reiser" },
});
if (created.error) {
  if (!/already.*registered|already.*exists/i.test(created.error.message))
    throw created.error;
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw error;
  userId = data.users.find((u) => u.email === EMAIL)?.id;
  if (!userId) throw new Error("user exists but not found via listUsers");
  console.log("user already existed:", userId);
} else {
  userId = created.data.user.id;
  console.log("user created:", userId);
}

// 2. Verify the trigger created the profile.
const profile = await admin.from("profiles").select("id,name").eq("id", userId).single();
if (profile.error) throw new Error(`profiles row missing: ${profile.error.message}`);
console.log("profile exists:", profile.data);

// 3. Look up CCS + Friedman FC ids.
const { data: css } = await admin.from("associations").select("id").eq("slug", "css").single();
const { data: friedman } = await admin
  .from("teams").select("id,name,leagues!inner(slug)")
  .eq("name", "Friedman FC").eq("leagues.slug", "over-40-friday").single();
if (!css || !friedman) throw new Error("CCS association or Friedman FC team not found");

// 4. Membership + role grants (§6), idempotent.
const mem = await admin.from("association_members")
  .upsert({ association_id: css.id, user_id: userId }, { onConflict: "association_id,user_id" });
if (mem.error) throw mem.error;

for (const grant of [
  { role: "association_manager", scope_type: "association", scope_id: css.id },
  { role: "referee", scope_type: "association", scope_id: css.id },
  { role: "team_manager", scope_type: "team", scope_id: friedman.id },
  { role: "player", scope_type: "association", scope_id: css.id },
]) {
  const r = await admin.from("role_grants")
    .upsert({ user_id: userId, ...grant }, { onConflict: "user_id,role,scope_type,scope_id" });
  if (r.error) throw r.error;
  console.log("granted:", grant.role, "on", grant.scope_type);
}

console.log("\ndone — user", EMAIL, "is association_manager + referee on CCS, team_manager of Friedman FC");
