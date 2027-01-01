"use server";
import { startSandbox } from "../src/sandbox";
import { cookies } from "next/headers";
import { assertLocal } from "../src/origin";
import { redirect } from "next/navigation";
import { database, record } from "../src/database";
import { home, login, logout, rename, Denied } from "../src/identity";

import {
  hold,
  consume,
  checkStart,
  invalidate,
  Superseded,
} from "../src/handoff";
import { preview } from "../src/sandbox";
export async function begin(brief: string, id?: number) {
  await assertLocal();
  const jar = await cookies();
  if (jar.has("studio") || process.env.SEDANI_LOCAL_LOGIN !== "enabled")
    return null;
  const { flow, key } = await hold(brief, id, jar.get("entry")?.value);
  jar.set("entry", key, {
    httpOnly: true,
    secure: !!preview(),
    sameSite: "strict",
    path: "/",
    maxAge: 300,
  });
  return flow;
}
export async function account(data: FormData) {
  let next = "/access";
  try {
    await assertLocal();
    const jar = await cookies();
    const token = jar.get("studio")?.value ?? "";
    const action = data.get("action");
    const key = jar.get("entry")?.value;
    const start =
      action === "login" || action === "guest"
        ? await checkStart(key, data.get("flow"))
        : null;
    if (start && token) throw new Superseded();
    async function complete(session: string) {
      if (start) {
        await consume(start, session);
        jar.delete("entry");
      }
    }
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
      await complete(guest.token);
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
      await complete(session);
      jar.set("studio", session, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 28800,
        path: "/",
      });
    } else if (action === "logout") {
      await logout(database(), token);
      if (key) {
        await invalidate(key);
        jar.delete("entry");
      }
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
    if (e instanceof Superseded) next = "/access?restart=1";
    else {
      if (!(e instanceof Denied)) record("operation-error");
      next = data.get("flow") ? "/access?new=1&failed=1" : "/access?failed=1";
    }
  }
  redirect(next);
}
