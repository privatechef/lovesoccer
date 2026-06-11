import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Magic-link landing. Handles both shapes:
//  - ?code=...            — Supabase's hosted verify endpoint (default email
//                           template) redirects here with a PKCE code.
//  - ?token_hash=&type=   — direct verification (customized email template).
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const next = searchParams.get("next") ?? "/";
  const supabase = await createClient();

  let reason = "missing-params";

  const code = searchParams.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
    reason = `code-exchange: ${error.message}`;
  }

  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) return NextResponse.redirect(new URL(next, request.url));
    reason = `otp: ${error.message}`;
  }

  // Supabase's verify endpoint forwards its own failures as query params.
  const upstream = searchParams.get("error_description") ?? searchParams.get("error");
  if (upstream) reason = `upstream: ${upstream}`;

  const fail = new URL("/?auth_error=1", request.url);
  fail.searchParams.set("reason", reason);
  return NextResponse.redirect(fail);
}
