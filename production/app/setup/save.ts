"use server";
import { cookies } from "next/headers";
import { database } from "../../src/database";
import { assertLocal } from "../../src/origin";
import { setup, type Preferences } from "../../src/setup";
export async function save(w: string, version: number, input: Preferences) {
  try {
    await assertLocal();
    const token = (await cookies()).get("studio")?.value;
    if (token)
      return await setup({ db: database(), token, w }, { version, input });
  } catch {}
  return null;
}
