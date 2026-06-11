import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

// The one door (MASTER.md Part II.3). Warm register — an emotional threshold,
// not a data terminal. No role pickers, no league pickers, one field.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/landing");

  return <LoginForm next={next ?? null} />;
}
