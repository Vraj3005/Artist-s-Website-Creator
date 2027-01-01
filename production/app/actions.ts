"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { database, record } from "../src/database";
import { login, logout, rename, Denied } from "../src/identity";

export async function account(data: FormData) {
  let next = "/";
  try {
    const h = await headers();
    const origin = h.get("origin");
    if (
      !origin ||
      !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) ||
      new URL(origin).host !== h.get("host")
    )
      throw new Denied();
    const jar = await cookies();
    const token = jar.get("studio")?.value ?? "";
    const action = data.get("action");
    if (action === "login") {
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
    next = "/?failed=1";
  }
  redirect(next);
}
