// Persisted v1 layout keys. Preserve the original document strings forever.
export const designs = [
  "Quiet Wall",
  "Folio No. 1",
  "Afterlight",
  "Pixel Field",
] as const;
export type Design = (typeof designs)[number];
const controls = [
  "palette",
  "type",
  "caption",
  "order",
  "fit",
  "focus",
] as const;
function edition(
  id: string,
  reference: number,
  name: string,
  discipline: string,
  layout: string,
  mood: string,
  density: string,
  description: string,
  renderer?: Design,
) {
  const style =
    renderer === "Afterlight" ? ("night" as const) : ("paper" as const);
  return {
    id,
    version: id + "@1",
    reference,
    name,
    discipline,
    layout,
    mood,
    density,
    description,
    renderer,
    availability: renderer ? "Editable" : "Preview only",
    controls: renderer ? controls : [],
    defaults: { style, face: "Inherited" as const },
    cover: "/press/" + reference + ".webp",
  };
}
export const catalog = [
  edition(
    "folio",
    1,
    "Folio No. 1",
    "Illustration",
    "Spread",
    "Playful",
    "Balanced",
    "Bold bylines and staggered pairs let each illustration lead into the next.",
    "Folio No. 1",
  ),
  edition(
    "pixel",
    9,
    "Pixel Field",
    "Digital art",
    "Index",
    "Playful",
    "Dense",
    "A chromatic contact sheet with keyboard browsing and a detail viewer.",
    "Pixel Field",
  ),
  edition(
    "wall",
    0,
    "Quiet Wall",
    "Painting",
    "Gallery",
    "Calm",
    "Open",
    "A single work at a time, framed in white space.",
    "Quiet Wall",
  ),
  edition(
    "after",
    2,
    "Afterlight",
    "Photography",
    "Strip",
    "Cinematic",
    "Balanced",
    "A panoramic sequence with a dark starting palette.",
    "Afterlight",
  ),
  edition(
    "cut",
    3,
    "Cut & Sew",
    "Fashion",
    "Spread",
    "Editorial",
    "Balanced",
    "Seasonal stories and garment details.",
  ),
  edition(
    "sequence",
    4,
    "Sequence",
    "Narrative",
    "Chapters",
    "Editorial",
    "Balanced",
    "Paired images with a deliberate reading order.",
  ),
  edition(
    "story",
    5,
    "Storyboard",
    "Animation",
    "Grid",
    "Playful",
    "Dense",
    "Sketches, studies and process notes.",
  ),
  edition(
    "type",
    6,
    "Type Specimen",
    "Branding",
    "Index",
    "Bold",
    "Dense",
    "Type-led identities and graphic case studies.",
  ),
  edition(
    "plan",
    7,
    "Plan & Section",
    "Architecture",
    "Grid",
    "Calm",
    "Balanced",
    "Project drawings beside site notes.",
  ),
  edition(
    "plinth",
    8,
    "Plinth",
    "Sculpture",
    "Gallery",
    "Calm",
    "Open",
    "Objects, surfaces and multiple views.",
  ),
  edition(
    "loop",
    10,
    "Loop Study",
    "Motion",
    "Strip",
    "Cinematic",
    "Dense",
    "A reel with individual scene studies.",
  ),
  edition(
    "room",
    11,
    "Room Guide",
    "Interiors",
    "Chapters",
    "Editorial",
    "Open",
    "Material palettes and room stories.",
  ),
];
export type Edition = (typeof catalog)[number];
export const registry = new Map(catalog.map((e) => [e.version, e]));
// Legacy handoffs store fixed reference numbers, never display positions.
export function byReference(ref: number | null, source = catalog) {
  return source.find((e) => e.reference === (ref ?? 0))!;
}
export function startingLayout(ref: number | null) {
  const item = byReference(ref);
  return item.renderer ? item : byReference(0);
}
