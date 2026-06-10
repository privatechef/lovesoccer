import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Shell } from "../shell";
import { LoginForm } from "./login-form";

export default async function LoginPage({ params }: { params: Promise<{ assoc: string }> }) {
  const { assoc } = await params;
  const supabase = await createClient();

  const { data: association } = await supabase
    .from("associations").select("id,name,slug").eq("slug", assoc).single();
  if (!association) notFound();

  const { data: seasons } = await supabase
    .from("seasons").select("name").eq("association_id", association.id)
    .eq("is_current", true).order("name");

  return (
    <Shell name={association.name} season={seasons?.[0]?.name ?? ""}>
      <LoginForm assocSlug={association.slug} />
    </Shell>
  );
}
