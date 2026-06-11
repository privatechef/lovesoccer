import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { WARM } from "@/lib/design";

// II.4 — landing: "right where they want to be".
// 1. default_association set → that association.
// 2. exactly one membership → there (the assoc page offers "make this home").
// 3. no memberships → the warm "Where do you play?" screen below.
// First-time detour (II.3): empty name and not skipped → /hello.
export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, default_association")
    .eq("id", user.id)
    .single();

  const cookieStore = await cookies();
  if (profile && profile.name === "" && !cookieStore.get("ls_hello_skipped")) {
    redirect("/hello?then=/landing");
  }

  if (profile?.default_association) {
    const { data: home } = await supabase
      .from("associations").select("slug").eq("id", profile.default_association).single();
    if (home) redirect(`/${home.slug}`);
  }

  const { data: memberships } = await supabase
    .from("association_members")
    .select("association:associations(slug)")
    .eq("user_id", user.id)
    .eq("status", "active");
  if (memberships?.length === 1 && memberships[0].association) {
    redirect(`/${memberships[0].association.slug}`);
  }

  // No memberships (or several, with no home picked) — Where do you play?
  const { data: associations } = await supabase
    .from("associations").select("slug, name").order("name");
  const serif = "var(--font-warm-serif), Georgia, serif";
  const display = "var(--font-warm-display), system-ui, sans-serif";

  return (
    <main
      className="flex flex-col items-center justify-center text-center"
      style={{ minHeight: "100vh", background: WARM.cream, color: WARM.ink, padding: "48px 24px" }}
    >
      <Image
        src="/crest.jpg"
        alt="LoveSoccer crest"
        width={84}
        height={84}
        style={{ borderRadius: 15, boxShadow: "0 14px 34px rgba(0,0,0,0.25)" }}
      />
      <h1
        style={{
          fontFamily: display, fontWeight: 700, fontSize: "clamp(30px, 6vw, 44px)",
          lineHeight: 1.1, color: WARM.navy, margin: "26px 0 0",
        }}
      >
        Where do you play?
      </h1>
      <p
        style={{
          fontFamily: serif, fontSize: 17, lineHeight: 1.5, color: WARM.muted,
          maxWidth: 440, margin: "14px 0 0",
        }}
      >
        Pick your league to see its tables and match nights — or just look around.
      </p>
      <div style={{ marginTop: 30, width: "100%", maxWidth: 380 }}>
        {(associations ?? []).map((a) => (
          <Link
            key={a.slug}
            href={`/${a.slug}`}
            className="ccs-tap"
            style={{
              display: "block", background: WARM.navy, color: WARM.cream, textDecoration: "none",
              fontFamily: display, fontWeight: 600, fontSize: 16, padding: "15px 24px",
              borderRadius: 999, marginBottom: 12,
            }}
          >
            {a.name}
          </Link>
        ))}
        <Link
          href="/"
          className="ccs-tap"
          style={{
            display: "block", color: WARM.muted, textDecoration: "none",
            fontFamily: display, fontWeight: 600, fontSize: 13.5, marginTop: 6,
          }}
        >
          Just look around →
        </Link>
      </div>
    </main>
  );
}
