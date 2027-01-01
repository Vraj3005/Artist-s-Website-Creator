import { database, record } from "../src/database";
export const dynamic = "force-dynamic";
export default async function Home() {
  let ready = false;
  try {
    ready =
      (
        await database().query(
          "select 1 from migrations where name='001_foundation.sql'",
        )
      ).rowCount === 1;
  } catch {
    record("unavailable");
  }
  return (
    <main>
      <header>
        Sedani <small>Studio / Local development</small>
      </header>
      <h1>Artist studio</h1>
      <p role="status">
        {ready
          ? "Database connected · Foundation installed"
          : "Storage unavailable. Check local configuration and migrations."}
      </p>
    </main>
  );
}
