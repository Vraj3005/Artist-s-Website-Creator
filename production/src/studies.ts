export const illustrations = [
  {
    asset: "tulip",
    title: "Night garden",
    alt: "A scarlet tulip with flowing indigo leaves on pink",
  },
  {
    asset: "fish",
    title: "High tide",
    alt: "A silver striped fish in a pool of cobalt blue",
  },
  {
    asset: "lemon",
    title: "Citron",
    alt: "Two lemons hanging among dark leaves",
  },
  {
    asset: "owl",
    title: "After hours",
    alt: "A wide-eyed owl with orange eyes and blue scalloped feathers",
  },
  {
    asset: "bird",
    title: "Morning call",
    alt: "A blackbird singing beneath a gold sun on vermilion",
  },
] as const;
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
  ...illustrations,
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

export function resolveTitle<T extends { title: string }>(
  works: T[],
  title: string,
) {
  const key = (s: string) => s.normalize("NFC").toLowerCase();
  return works.filter((work) => key(work.title) === key(title));
}
