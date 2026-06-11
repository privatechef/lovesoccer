import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Only ever redirect within our own origin.
function safePath(p: string | null | undefined): string | null {
  return p && p.startsWith("/") && !p.startsWith("//") ? p : null;
}

// Magic-link landing. Handles both shapes:
//  - ?code=...            — Supabase's hosted verify endpoint redirects here with a PKCE code.
//  - ?token_hash=&type=   — direct verification (customized email template).
// Destination: ?next= (path), else ?redirect_to= (full URL from {{ .RedirectTo }}),
// else /landing (MASTER.md II.4).
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  let next = safePath(searchParams.get("next"));
  if (!next) {
    const rt = searchParams.get("redirect_to");
    if (rt) {
      try {
        const u = new URL(rt);
        if (u.origin === new URL(request.url).origin) {
          next =
            u.pathname === "/auth/confirm"
              ? safePath(u.searchParams.get("next"))
              : safePath(u.pathname + u.search);
        }
      } catch {
        // ignore malformed redirect_to
      }
    }
  }
  next = next ?? "/landing";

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

  const upstream = searchParams.get("error_description") ?? searchParams.get("error");
  if (upstream) reason = `upstream: ${upstream}`;

  const fail = new URL("/?auth_error=1", request.url);
  fail.searchParams.set("reason", reason);
  return NextResponse.redirect(fail);
}
