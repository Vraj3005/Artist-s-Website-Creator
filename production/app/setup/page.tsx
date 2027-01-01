import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { database } from "../../src/database";
import { setup } from "../../src/setup";
import Welcome from "./welcome";
import "./welcome.css";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const { w } = await searchParams;
  const token = (await cookies()).get("studio")?.value;
  if (!w || !token) redirect("/access?new=1");
  let initial;
  try {
    initial = await setup({ db: database(), token, w });
  } catch {
    redirect("/access?failed=1");
  }
  if (initial.started) redirect("/canvas?w=" + w + "&view=Home");
  return <Welcome w={w} initial={initial} />;
}
