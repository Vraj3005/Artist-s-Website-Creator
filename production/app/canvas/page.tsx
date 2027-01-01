import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { workspace } from "../../src/releases";
import { database, record } from "../../src/database";
import { Denied } from "../../src/identity";
import { setup } from "../../src/setup";
import Editor from "./editor";
import "./canvas.css";
export default async function Canvas({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; view?: string }>;
}) {
  const token = (await cookies()).get("studio")?.value;
  const { w, view } = await searchParams;
  if (!token || !w) redirect("/access");
  try {
    const state = await workspace({ db: database(), token, w });
    return (
      <Editor
        key={w}
        view={view}
        preferences={(await setup({ db: database(), token, w })).current}
        w={w}
        initial={state}
      />
    );
  } catch (e) {
    if (!(e instanceof Denied)) record("unavailable");
  }
  return (
    <main>
      <h1>Studio unavailable</h1>
      <a href="/access">Check access or sign in again</a>
    </main>
  );
}
