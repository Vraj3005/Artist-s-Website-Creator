import { designs } from "./appearance";
import { studies, addPrint } from "./studies";
import { resolveTitle } from "./studies";
import { z } from "zod";
import { id, revision } from "./domain";
import {
  command,
  type Command,
  type Portfolio,
  Conflict,
  sections,
} from "./model";

const restore = z.strictObject({
  type: z.literal("restore"),
  target: revision.positive(),
});
const publish = z.strictObject({ type: z.literal("publish") });
const visual = z.strictObject({ manual: z.union([command, restore, publish]) });
const chat = z.strictObject({
  text: z.string().trim().min(1).max(250),
  section: id.optional(),
});
export const requestSchema = z.strictObject({
  base: revision,
  live: revision,
  operation: id,
  input: z.union([visual, chat]),
});
export type Request = z.infer<typeof requestSchema>;
export type Intent =
  | Command
  | z.infer<typeof restore>
  | z.infer<typeof publish>;
export class NoChange extends Error {}
export class Clarify extends Error {}
// These are complete local commands. No partial matches or model access.
export function understand(request: Request, draft: Portfolio | null): Intent {
  const input = request.input;
  if ("manual" in input) return input.manual;
  const phrase = input.text.toLowerCase().replace(/[.!]$/, "");
  if (!draft) {
    if (phrase === "create my portfolio")
      return { type: "start", name: "Mira Vale" };
    throw new Clarify();
  }
  const design = designs.find((d) => phrase === "use " + d.toLowerCase());
  if (design) return { type: "template", design };
  if (phrase === "make it darker") return { type: "style", style: "night" };
  if (phrase === "use a light background")
    return { type: "style", style: "paper" };
  if (phrase === "undo my last change" && request.base > 1)
    return { type: "restore", target: request.base - 1 };
  if (phrase === "publish my website") return { type: "publish" };
  const sample = studies.find(
    (a) =>
      phrase === "add " + a.asset + " to work" ||
      phrase === "add " + a.title.toLowerCase() + " to work",
  );
  if (sample) {
    if (draft.art.some((x) => x.asset === sample.asset)) throw new Clarify();
    return addPrint(sample);
  }
  const found = /^place (.{1,120}) here$/u.exec(phrase);
  if (found && input.section) {
    if (!sections(draft).some((x) => x.id === input.section))
      throw new Conflict();
    const works = resolveTitle(draft.art, found[1]);
    if (works.length !== 1) throw new Clarify();
    return { type: "place", section: input.section, art: works[0].id };
  }
  throw new Clarify();
}
