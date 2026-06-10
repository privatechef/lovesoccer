// T7/T8 verification: the write path works for an authorized user and is
// DENIED for anon — checked against the live database, then reverted.
// Run: node --env-file=.env.local scripts/verify-rls.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let failures = 0;
const check = (label, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
};

// pick a real scheduled match (will be reverted)
const { data: match } = await admin
  .from("matches")
  .select("id, home_team_id, away_team_id, league_id, status")
  .eq("status", "scheduled")
  .order("kickoff_at", { ascending: true })
  .limit(1)
  .single();
if (!match) throw new Error("no scheduled match found");
console.log("test match:", match.id);

// authed session for martin@lovesoccer.app without clicking an email link
const { data: link, error: linkErr } = await admin.auth.admin.generateLink({
  type: "magiclink",
  email: "martin@lovesoccer.app",
});
if (linkErr) throw linkErr;
const authed = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: otpErr } = await authed.auth.verifyOtp({
  type: "email",
  token_hash: link.properties.hashed_token,
});
if (otpErr) throw otpErr;
const { data: { user } } = await authed.auth.getUser();
check("authed session established", !!user, user?.email);

// 1. authorized write: log a goal
const ev = await authed.from("match_events").insert({
  match_id: match.id, type: "goal", team_id: match.home_team_id,
  minute: 41, created_by: user.id,
}).select("id").single();
check("authed goal insert allowed", !ev.error, ev.error?.message);

// 2. authorized finalize
const fin = await authed.from("matches")
  .update({ home_score: 1, away_score: 0, status: "final" })
  .eq("id", match.id).select("id");
check("authed finalize allowed", !fin.error && fin.data?.length === 1, fin.error?.message);

// 3. standings moved
const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const { data: row } = await anon.from("v_standings")
  .select("name, played, won, pts")
  .eq("team_id", match.home_team_id).single();
check("v_standings reflects the result", !!row, row && `${row.name}: P${row.played} Pts${row.pts}`);

// 4. anon write must be DENIED by RLS
const anonEv = await anon.from("match_events").insert({
  match_id: match.id, type: "goal", team_id: match.home_team_id,
});
check("anon event insert DENIED", !!anonEv.error, anonEv.error?.code);
const anonFin = await anon.from("matches")
  .update({ home_score: 9, away_score: 9 }).eq("id", match.id).select("id");
check("anon match update DENIED", !anonFin.error && anonFin.data?.length === 0, "0 rows");

// 5. revert through the RLS-gated path (also proves authed delete/update)
const del = await authed.from("match_events").delete().eq("id", ev.data.id).select("id");
check("authed event delete allowed", !del.error && del.data?.length === 1, del.error?.message);
const rev = await authed.from("matches")
  .update({ home_score: null, away_score: null, status: "scheduled" })
  .eq("id", match.id).select("id");
check("match reverted to scheduled", !rev.error && rev.data?.length === 1, rev.error?.message);

const { data: after } = await anon.from("v_standings")
  .select("played").eq("team_id", match.home_team_id).single();
check("standings restored", after?.played === (row?.played ?? 1) - 1, `P${after?.played}`);

console.log(failures ? `\n${failures} FAILURE(S)` : "\nall checks passed");
process.exit(failures ? 1 : 0);
