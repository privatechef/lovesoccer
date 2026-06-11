import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import { WARM } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { setHome, updateName } from "./actions";

// Minimal account hub (II.6 — full hub is a later milestone). Warm register:
// this is the person's room, not an association's data terminal.
export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase.from("profiles").select("name, default_association").eq("id", user.id).single(),
    supabase
      .from("association_members")
      .select("association:associations(id, slug, name)")
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);

  const display = "var(--font-warm-display), system-ui, sans-serif";
  const serif = "var(--font-warm-serif), Georgia, serif";
  const card = {
    background: "#fff", borderRadius: 16, padding: "20px 20px",
    border: `1px solid ${WARM.paperline}`, marginTop: 16, textAlign: "left" as const,
  };
  const label = {
    fontFamily: display, fontSize: 11, letterSpacing: 1.6, textTransform: "uppercase" as const,
    color: WARM.muted, fontWeight: 700 as const,
  };

  return (
    <main style={{ minHeight: "100vh", background: WARM.cream, color: WARM.ink, padding: "48px 24px" }}>
      <div className="mx-auto" style={{ maxWidth: 420 }}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <Image src="/crest.jpg" alt="LoveSoccer" width={44} height={44} style={{ borderRadius: 10 }} />
          <div>
            <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 19, color: WARM.navy, lineHeight: 1.2 }}>
              Your account
            </div>
            <div style={{ fontFamily: display, fontSize: 12, color: WARM.muted, marginTop: 2 }}>{user.email}</div>
          </div>
        </div>

        {/* name */}
        <div style={card}>
          <div style={label}>Name</div>
          <form action={updateName} className="flex" style={{ gap: 8, marginTop: 10 }}>
            <input
              name="name"
              defaultValue={profile?.name ?? ""}
              placeholder="Your name"
              className="ccs-in"
              style={{
                flex: 1, fontFamily: display, padding: "11px 14px", borderRadius: 10,
                border: `1px solid ${WARM.paperline}`, background: WARM.cream, color: WARM.ink, outline: "none",
              }}
            />
            <button
              type="submit"
              className="ccs-tap"
              style={{
                background: WARM.navy, color: WARM.cream, border: "none", cursor: "pointer",
                fontFamily: display, fontWeight: 700, fontSize: 13.5, padding: "11px 18px", borderRadius: 10,
              }}
            >
              Save
            </button>
          </form>
        </div>

        {/* home + memberships */}
        <div style={card}>
          <div style={label}>Your leagues</div>
          {(memberships ?? []).length === 0 ? (
            <div style={{ fontFamily: serif, fontSize: 14, color: WARM.muted, marginTop: 10, lineHeight: 1.5 }}>
              You haven&rsquo;t joined an association yet.{" "}
              <Link href="/landing" style={{ color: WARM.rust }}>Find one →</Link>
            </div>
          ) : (
            (memberships ?? []).map((m) =>
              m.association ? (
                <div
                  key={m.association.id}
                  className="flex items-center justify-between"
                  style={{ marginTop: 12, gap: 10 }}
                >
                  <Link
                    href={`/${m.association.slug}`}
                    style={{ fontFamily: display, fontWeight: 700, fontSize: 15, color: WARM.navy, textDecoration: "none" }}
                  >
                    {m.association.name}
                  </Link>
                  {profile?.default_association === m.association.id ? (
                    <span style={{ fontFamily: display, fontSize: 11.5, fontWeight: 700, color: WARM.green }}>
                      Home ✓
                    </span>
                  ) : (
                    <form action={setHome}>
                      <input type="hidden" name="association_id" value={m.association.id} />
                      <button
                        type="submit"
                        className="ccs-tap"
                        style={{
                          background: "none", border: `1px solid ${WARM.paperline}`, cursor: "pointer",
                          fontFamily: display, fontWeight: 600, fontSize: 11.5, color: WARM.muted,
                          padding: "6px 12px", borderRadius: 999,
                        }}
                      >
                        Make home
                      </button>
                    </form>
                  )}
                </div>
              ) : null
            )
          )}
          {profile?.default_association && (
            <form action={setHome} style={{ marginTop: 14 }}>
              <input type="hidden" name="association_id" value="" />
              <button
                type="submit"
                className="ccs-tap"
                style={{
                  background: "none", border: "none", cursor: "pointer", padding: 0,
                  fontFamily: display, fontSize: 12, fontWeight: 600, color: WARM.muted,
                }}
              >
                Clear home — choose each time I sign in
              </button>
            </form>
          )}
        </div>

        {/* sign out */}
        <form action="/auth/signout" method="post" style={{ marginTop: 22, textAlign: "center" }}>
          <button
            type="submit"
            className="ccs-tap"
            style={{
              background: "none", border: `1px solid ${WARM.paperline}`, cursor: "pointer",
              fontFamily: display, fontWeight: 700, fontSize: 13.5, color: WARM.rust,
              padding: "12px 28px", borderRadius: 999,
            }}
          >
            Sign out
          </button>
        </form>
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Link href="/landing" style={{ fontFamily: display, fontSize: 12.5, fontWeight: 600, color: WARM.muted, textDecoration: "none" }}>
            ← Back to the game
          </Link>
        </div>
      </div>
    </main>
  );
}
