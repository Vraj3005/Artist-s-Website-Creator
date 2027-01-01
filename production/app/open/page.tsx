import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { home } from "../../src/identity";
import { database } from "../../src/database";
export default async function Open({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const token = (await cookies()).get("studio")?.value;
  let w;
  try {
    if (token)
      w = (await home(database(), token)).spaces.find((s) => s.owner)?.id;
  } catch {}
  if (!w) redirect("/access");
  redirect(
    view === "Setup"
      ? "/setup?w=" + w
      : "/canvas?w=" + w + "&view=" + encodeURIComponent(view ?? "Home"),
  );
}
