import { preview } from "./sandbox";
import { headers } from "next/headers";
import { Denied } from "./identity";
export async function assertLocal() {
  const h = await headers();
  const origin = h.get("origin");
  const expected = preview();
  if (process.env.SEDANI_PREVIEW_ORIGIN) {
    if (
      !expected ||
      origin !== expected ||
      new URL(expected).host !== (h.get("x-forwarded-host") ?? h.get("host"))
    )
      throw new Denied();
    return;
  }
  if (
    !origin ||
    !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) ||
    new URL(origin).host !== h.get("host")
  )
    throw new Denied();
}
