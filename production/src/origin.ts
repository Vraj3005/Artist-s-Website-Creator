import { headers } from "next/headers";
import { Denied } from "./identity";
export async function assertLocal() {
  const h = await headers();
  const origin = h.get("origin");
  if (
    !origin ||
    !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) ||
    new URL(origin).host !== h.get("host")
  )
    throw new Denied();
}
