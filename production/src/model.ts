import { designs } from "./appearance";
import { illustrations, studies, addPrint } from "./studies";
import { z } from "zod";
import { id } from "./domain";
const design = z.enum(designs);
const face = z.enum(["Inherited", "Serif", "Sans"]);
const title = z.string().trim().min(1).max(120);
const text = z.string().max(3000);
const asset = z.enum(studies.map((s) => s.asset));
const meta = z.strictObject({
  title,
  alt: title,
  credit: title,
  description: text,
  medium: title,
});
const style = z.enum(["paper", "night"]);
const fit = z.enum(["contain", "cover"]);
const focal = z.number().int().min(0).max(100);
const placement = z.strictObject({
  id,
  art: id,
  fit,
  x: focal,
  y: focal,
  caption: title.optional(),
});
const section = z.strictObject({
  id,
  title,
  placements: z.array(placement).max(40),
});
const page = z.strictObject({ id, title, sections: z.array(section).max(20) });
const art = meta.extend({ id, media: id, asset });
const group = z.strictObject({ id, title, works: z.array(id).max(100) });
const profile = z.strictObject({
  name: title,
  bio: text,
  style,
  design: design.optional(),
  face: face.optional(),
});
export const documentModel = z
  .strictObject({
    profile,
    art: z.array(art).max(200),
    groups: z.array(group).max(30),
    pages: z.array(page).min(1).max(20),
  })
  .superRefine((m, ctx) => {
    const ids = new Set<string>();
    const unique = (key: string) => {
      if (ids.has(key))
        ctx.addIssue({ code: "custom", message: "Duplicate identity" });
      ids.add(key);
    };
    const ref = (key: string) => {
      if (!m.art.some((a) => a.id === key))
        ctx.addIssue({ code: "custom", message: "Unknown work" });
    };
    for (const a of m.art) {
      unique(a.id);
      unique(a.media);
    }
    for (const g of m.groups) {
      unique(g.id);
      if (new Set(g.works).size !== g.works.length)
        ctx.addIssue({ code: "custom", message: "Duplicate membership" });
      g.works.forEach(ref);
    }
    for (const p of m.pages) {
      unique(p.id);
      for (const s of p.sections) {
        unique(s.id);
        for (const item of s.placements) {
          unique(item.id);
          ref(item.art);
        }
      }
    }
  });
export type Portfolio = z.infer<typeof documentModel>;
export const command = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("start"),
    setupVersion: z.number().int().positive().optional(),
    name: title,
    bio: text.optional(),
    style: style.optional(),
    design: design.optional(),
    sample: z.union([z.boolean(), z.literal("illustrator")]).optional(),
  }),
  z.strictObject({ type: z.literal("template"), design }),
  z.strictObject({ type: z.literal("font"), face }),
  z.strictObject({ type: z.literal("profile"), name: title, bio: text }),
  z.strictObject({ type: z.literal("style"), style }),
  z.strictObject({ type: z.literal("add"), asset, meta }),
  z.strictObject({ type: z.literal("metadata"), art: id, meta }),
  z.strictObject({
    type: z.literal("collect"),
    title,
    works: z.array(id).max(100),
  }),
  z.strictObject({
    type: z.literal("members"),
    group: id,
    works: z.array(id).max(100),
  }),
  z.strictObject({ type: z.literal("page"), title }),
  z.strictObject({ type: z.literal("section"), page: id, title }),
  z.strictObject({ type: z.literal("heading"), section: id, title }),
  z.strictObject({ type: z.literal("place"), section: id, art: id }),
  z.strictObject({
    type: z.literal("framing"),
    placement: id,
    caption: z.string().trim().max(120),
    position: z.number().int().min(1).max(40),
    fit,
    x: focal,
    y: focal,
  }),
  z.strictObject({ type: z.literal("unplace"), placement: id }),
  z.strictObject({
    type: z.literal("crop"),
    placement: id,
    fit,
    x: focal,
    y: focal,
  }),
  z.strictObject({ type: z.literal("withdraw"), art: id }),
]);
export type Command = z.infer<typeof command>;
export class Conflict extends Error {}
function requireItem<T>(value: T | undefined): T {
  if (!value) throw new Conflict();
  return value;
}
export const sections = (m: Portfolio) => m.pages.flatMap((p) => p.sections);
export function createPage(title: string) {
  return {
    id: crypto.randomUUID(),
    title,
    sections: [
      { id: crypto.randomUUID(), title: "Selected works", placements: [] },
    ],
  };
}
// IDs are allocated once during preparation. Acceptance stores the reviewed document.
export function prepare(previous: Portfolio | null, cmd: Command): Portfolio {
  if (cmd.type === "start") {
    if (previous) throw new Conflict();
    let initial = documentModel.parse({
      profile: {
        name: cmd.name,
        bio: cmd.bio ?? "",
        ...(cmd.design ? { design: cmd.design } : {}),
        style: cmd.style ?? "paper",
      },
      pages: [createPage("Home")],
      art: [],
      groups: [],
    });
    if (cmd.sample)
      for (const work of cmd.sample === "illustrator"
        ? illustrations
        : studies.slice(0, 3)) {
        initial = prepare(initial, addPrint(work));
        initial = prepare(initial, {
          type: "place",
          art: initial.art.at(-1)!.id,
          section: initial.pages[0].sections[0].id,
        });
      }
    return initial;
  }
  const m = structuredClone(requireItem(previous ?? undefined));
  switch (cmd.type) {
    case "template":
      m.profile.design = cmd.design;
      break;
    case "font":
      m.profile.face = cmd.face;
      break;
    case "style":
      m.profile.style = cmd.style;
      break;
    case "profile":
      Object.assign(m.profile, { name: cmd.name, bio: cmd.bio });
      break;
    case "add":
      m.art.push({
        ...cmd.meta,
        id: crypto.randomUUID(),
        media: crypto.randomUUID(),
        asset: cmd.asset,
      });
      break;
    case "metadata":
      Object.assign(requireItem(m.art.find((x) => x.id === cmd.art)), cmd.meta);
      break;
    case "collect":
      m.groups.push({
        id: crypto.randomUUID(),
        title: cmd.title,
        works: cmd.works,
      });
      break;
    case "members":
      requireItem(m.groups.find((g) => g.id === cmd.group)).works = cmd.works;
      break;
    case "page":
      m.pages.push(createPage(cmd.title));
      break;
    case "section":
      requireItem(m.pages.find((p) => p.id === cmd.page)).sections.push({
        id: crypto.randomUUID(),
        title: cmd.title,
        placements: [],
      });
      break;
    case "heading":
      requireItem(sections(m).find((s) => s.id === cmd.section)).title =
        cmd.title;
      break;
    case "place":
      requireItem(
        sections(m).find((s) => s.id === cmd.section),
      ).placements.push({
        id: crypto.randomUUID(),
        art: cmd.art,
        fit: "contain",
        x: 50,
        y: 50,
      });
      break;
    case "unplace": {
      const group = requireItem(
        sections(m).find((s) =>
          s.placements.some((x) => x.id === cmd.placement),
        ),
      );
      group.placements = group.placements.filter((x) => x.id !== cmd.placement);
      break;
    }
    case "framing": {
      const list = requireItem(
        sections(m).find((s) =>
          s.placements.some((p) => p.id === cmd.placement),
        ),
      ).placements;
      if (cmd.position > list.length) throw new Conflict();
      const [item] = list.splice(
        list.findIndex((p) => p.id === cmd.placement),
        1,
      );
      Object.assign(item, { fit: cmd.fit, x: cmd.x, y: cmd.y });
      if (cmd.caption) item.caption = cmd.caption;
      else delete item.caption;
      list.splice(cmd.position - 1, 0, item);
      break;
    }
    case "crop":
      Object.assign(
        requireItem(
          sections(m)
            .flatMap((s) => s.placements)
            .find((x) => x.id === cmd.placement),
        ),
        { fit: cmd.fit, x: cmd.x, y: cmd.y },
      );
      break;
    case "withdraw":
      requireItem(m.art.find((x) => x.id === cmd.art));
      break;
  }
  return documentModel.parse(m);
}
