"use server";
import { startSandbox } from "../src/sandbox";
import { cookies } from "next/headers";
import { assertLocal } from "../src/origin";
import { redirect } from "next/navigation";
import { database, record } from "../src/database";
import { home, login, logout, rename, Denied } from "../src/identity";

export async function account(data: FormData) {
  let next = "/access";
  try {
    await assertLocal();
    const jar = await cookies();
    const token = jar.get("studio")?.value ?? "";
    const action = data.get("action");
    if (action === "guest") {
      if (token) {
        let active = false;
        try {
          await home(database(), token);
          active = true;
        } catch (e) {
          if (!(e instanceof Denied)) throw e;
        }
        if (active) throw new Denied();
      }
      const guest = await startSandbox(database());
      jar.set("studio", guest.token, {
        httpOnly: true,
        sameSite: "strict",
        secure: true,
        maxAge: 28800,
        path: "/",
      });
      next = "/setup?w=" + guest.w;
    } else if (action === "login") {
      if (process.env.SEDANI_PREVIEW_ORIGIN) throw new Denied();
      const session = await login(database(), String(data.get("code")));
      jar.set("studio", session, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 28800,
        path: "/",
      });
    } else if (action === "logout") {
      await logout(database(), token);
      jar.delete("studio");
    } else if (action === "rename") {
      await rename(
        database(),
        token,
        String(data.get("workspace")),
        String(data.get("name") ?? ""),
      );
    } else throw new Denied();
  } catch (e) {
    if (!(e instanceof Denied)) record("operation-error");
    next = "/access?failed=1";
  }
  redirect(next);
}
