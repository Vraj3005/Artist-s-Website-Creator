"use server";
import { cookies } from "next/headers";
import { z } from "zod";
import { database, record } from "../../src/database";
import { assertLocal } from "../../src/origin";
import { Denied } from "../../src/identity";
import { Conflict } from "../../src/model";
import { NoChange, Clarify, type Request } from "../../src/brief";
import {
  workspace,
  decide,
  review,
  type Decision,
  type Review,
} from "../../src/releases";

export type Action =
  | { kind: "review"; request: Request | string }
  | { kind: "decision"; id: string; result: Decision }
  | { kind: "refresh" };
export async function send(w: string, action: Action) {
  try {
    await assertLocal();
    const token = (await cookies()).get("studio")?.value;
    if (!token) throw new Denied();
    const session = { db: database(), token, w };
    let plan: Review | null = null;
    let message = "";
    if (action.kind === "decision") {
      const rev = await decide(session, action.id, action.result);
      message =
        action.result === "reject"
          ? "Discarded. No change."
          : action.result === "publish"
            ? "Published r" + rev + " locally."
            : "Saved to draft · r" + rev;
    } else if (action.kind === "review") {
      plan = await review(session, action.request);
      message = "Review this change before continuing.";
    } else if (action.kind !== "refresh") throw new Denied();
    const studio = await workspace(session);
    if (
      plan &&
      (studio.base !== plan.base ||
        studio.live !== plan.live ||
        !studio.pending.includes(plan.operation))
    )
      throw new Conflict();
    return { ok: true as const, studio, plan, message };
  } catch (e) {
    if (e instanceof Denied)
      return { ok: false as const, reason: "denied" as const };
    if (e instanceof NoChange)
      return { ok: false as const, reason: "same" as const };
    if (e instanceof Clarify)
      return { ok: false as const, reason: "unclear" as const };
    if (e instanceof Conflict)
      return { ok: false as const, reason: "stale" as const };
    if (e instanceof z.ZodError)
      return { ok: false as const, reason: "invalid" as const };
    record("operation-error");
    return { ok: false as const, reason: "failed" as const };
  }
}
