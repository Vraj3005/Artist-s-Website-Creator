export const studies = [
  {
    asset: "tide",
    title: "Tide",
    alt: "Vermilion sun over layered ochre and black hills",
  },
  {
    asset: "loam",
    title: "Loam",
    alt: "Amber sky and layered rust and crimson hills",
  },
  {
    asset: "reed",
    title: "Reed",
    alt: "Pine green sun above a sweeping sand bank",
  },
] as const;
export function addPrint({ asset, title, alt }: (typeof studies)[number]) {
  return {
    type: "add",
    asset,
    meta: {
      title,
      alt,
      description: "",
      medium: "Digital print",
      credit: "Synthetic study",
    },
  } as const;
}
