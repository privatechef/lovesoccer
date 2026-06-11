import Link from "next/link";
import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "./shell";
import { Tabs } from "./tabs";
import { MakeHome } from "./make-home";
import { JoinRequest } from "./join";

export default async function AssocHome({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: seasons } = await supabase
    .from("seasons").select("name").eq("association_id", association.id)
    .eq("is_current", true).order("name");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // II.4 home offer + II.5 join state + manager strip.
  let offerHome = false;
  let isMember = false;
  let hasPending = false;
  let pendingCount = 0;
  let isManager = false;
  if (user) {
    const [{ data: profile }, { data: membership }, { data: myRequest }, { data: grant }] =
      await Promise.all([
        supabase.from("profiles").select("default_association").eq("id", user.id).single(),
        supabase
          .from("association_members")
          .select("user_id")
          .eq("association_id", association.id)
          .eq("user_id", user.id)
          .eq("status", "active")
          .maybeSingle(),
        supabase
          .from("membership_requests")
          .select("id")
          .eq("association_id", association.id)
          .eq("player_id", user.id)
          .eq("status", "pending")
          .maybeSingle(),
        supabase
          .from("role_grants")
          .select("id")
          .eq("user_id", user.id)
          .eq("role", "association_manager")
          .eq("scope_type", "association")
          .eq("scope_id", association.id)
          .maybeSingle(),
      ]);
    isMember = !!membership;
    hasPending = !!myRequest;
    isManager = !!grant;
    offerHome = isMember && !profile?.default_association;
    if (isManager) {
      const { count } = await supabase
        .from("membership_requests")
        .select("*", { count: "exact", head: true })
        .eq("association_id", association.id)
        .eq("status", "pending");
      pendingCount = count ?? 0;
    }
  }

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""}>
      <Tabs slug={association.slug} active="home" />
      <div className="ccs-up" style={{ marginTop: 16 }}>
        <Link
          href={`/${association.slug}/table`}
          className="ccs-tap"
          style={{
            display: "block", textAlign: "center", background: C.ink, color: "#fff",
            textDecoration: "none", fontFamily: F.display, fontWeight: 700, fontSize: 14.5,
            padding: "13px 16px", borderRadius: 12,
          }}
        >
          League tables
        </Link>
        {offerHome && (
          <MakeHome assocId={association.id} slug={association.slug} name={association.name} />
        )}
        {user && !isMember && !hasPending && (
          <JoinRequest assocId={association.id} slug={association.slug} name={association.name} />
        )}
        {user && !isMember && hasPending && (
          <div
            style={{
              marginTop: 14, border: `1px solid ${C.line}`, background: "#FAFAF7",
              borderRadius: 12, padding: "12px 14px", fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5,
            }}
          >
            Request sent — waiting on the association manager.
          </div>
        )}
        {isManager && (
          <Link
            href={`/${association.slug}/admin/requests`}
            className="ccs-tap flex items-center justify-between"
            style={{
              marginTop: 14, border: `1px solid ${C.line}`, background: "#FAFAF7",
              borderRadius: 12, padding: "12px 14px", textDecoration: "none",
            }}
          >
            <span style={{ fontSize: 12.5, color: C.inkSoft }}>Join requests</span>
            <span
              style={{
                fontFamily: F.display, fontWeight: 800, fontSize: 13, color: pendingCount > 0 ? C.accent : C.inkFaint,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {pendingCount}
            </span>
          </Link>
        )}
        <div
          style={{
            marginTop: 14, fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {user ? (
            <span className="flex items-center" style={{ gap: 12 }}>
              <Link href="/account" className="ccs-tap" style={{ color: C.inkSoft, textDecoration: "none" }}>
                Signed in · {user.email}
              </Link>
              <form action="/auth/signout" method="post" style={{ marginLeft: "auto" }}>
                <button
                  type="submit"
                  className="ccs-tap"
                  style={{
                    background: "none", border: "none", cursor: "pointer", padding: 0,
                    fontSize: 10.5, letterSpacing: 1, textTransform: "uppercase",
                    color: C.inkFaint, fontFamily: F.body, fontWeight: 600,
                  }}
                >
                  Sign out
                </button>
              </form>
            </span>
          ) : (
            <Link href={`/login?next=/${association.slug}`} className="ccs-tap"
              style={{ color: C.inkSoft, textDecoration: "none" }}>
              Sign in →
            </Link>
          )}
        </div>
      </div>
    </Shell>
  );
}
