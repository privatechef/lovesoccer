import { C, F } from "@/lib/design";
import { createClient } from "@/lib/supabase/server";
import { RoleLens, type Surface } from "./role-lens";

// §3a app shell — every association page lives inside this. When `assoc` is
// provided, a signed-in user sees the role lens (current surface + switcher).
export async function Shell({
  name,
  season,
  assoc,
  surface = "player",
  children,
}: {
  name: string;
  season: string;
  assoc?: { id: string; slug: string };
  surface?: "player" | "referee" | "manager";
  children: React.ReactNode;
}) {
  let lens: React.ReactNode = null;
  if (assoc) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: grants } = await supabase
        .from("role_grants")
        .select("role, scope_type, scope_id")
        .eq("user_id", user.id);
      const has = (role: string) =>
        (grants ?? []).some(
          (g) => g.role === role && g.scope_type === "association" && g.scope_id === assoc.id
        );
      const surfaces: Surface[] = [{ key: "player", label: "Player", href: `/${assoc.slug}` }];
      if (has("referee")) surfaces.push({ key: "referee", label: "Referee", href: `/${assoc.slug}/ref` });
      if (has("association_manager"))
        surfaces.push({ key: "manager", label: "Manager", href: `/${assoc.slug}/admin` });
      lens = <RoleLens current={surface} surfaces={surfaces} />;
    }
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: F.body, color: C.ink, background: C.paper }}>
      <div className="mx-auto" style={{ maxWidth: 600, padding: "40px 22px 56px" }}>
        <div className="flex items-center" style={{ gap: 9 }}>
          <span style={{ fontSize: 15, color: C.accent, lineHeight: 1 }}>⚜</span>
          <span
            style={{
              fontFamily: F.display, fontWeight: 800, fontSize: 13.5, letterSpacing: 1.5,
              textTransform: "uppercase", color: C.ink,
            }}
          >
            {name}
          </span>
          <span
            style={{
              marginLeft: "auto", fontSize: 10.5, color: C.inkFaint, letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            {season}
          </span>
        </div>
        <div style={{ height: 1, background: C.line, margin: "16px 0 14px" }} />
        {lens}
        {children}
      </div>
    </div>
  );
}
