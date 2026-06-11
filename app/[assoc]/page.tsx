import Link from "next/link";
import { notFound } from "next/navigation";
import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "./shell";
import { Tabs } from "./tabs";
import { MakeHome } from "./make-home";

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

  // II.4 — offer "make this my home" the first time a member lands here.
  let offerHome = false;
  if (user) {
    const [{ data: profile }, { data: membership }] = await Promise.all([
      supabase.from("profiles").select("default_association").eq("id", user.id).single(),
      supabase
        .from("association_members")
        .select("user_id")
        .eq("association_id", association.id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle(),
    ]);
    offerHome = !!membership && !profile?.default_association;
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
        <div
          style={{
            marginTop: 14, fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {user ? (
            <>Signed in · {user.email}</>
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
