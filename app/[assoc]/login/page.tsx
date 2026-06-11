import { redirect } from "next/navigation";

// II.3 — one door. There are no per-association entrances; this path survives
// only to forward old links to /login with the association as the destination.
export default async function AssocLoginRedirect({
  params,
}: {
  params: Promise<{ assoc: string }>;
}) {
  const { assoc } = await params;
  redirect(`/login?next=/${assoc}`);
}
