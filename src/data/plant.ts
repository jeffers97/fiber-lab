export type RegionKey = "boll" | "fiber" | "seed" | "leaf" | "stem";

export interface Region {
  key: RegionKey;
  title: string;
  label: string;
  text: string;
  /** Position and reach on the plant drawing, in its 300 x 500 units. */
  x: number;
  y: number;
  r: number;
}

export const REGIONS: Region[] = [
  {
    key: "boll",
    title: "Cotton boll",
    label: "Boll",
    text: "The ripe fruit of the plant. It splits open into four or five locks of seed and lint, and an average boll holds nearly 500,000 fibers.",
    x: 142, y: 84, r: 44,
  },
  {
    key: "fiber",
    title: "Single fiber",
    label: "Fiber",
    text: "One long cell, grown from the seed coat. As it dries, the hollow center (the lumen) collapses and the fiber twists into a flat ribbon. Those twists help fibers grip each other in yarn.",
    x: 236, y: 132, r: 40,
  },
  {
    key: "seed",
    title: "Cottonseed",
    label: "Seed",
    text: "Seeds sit inside the boll, and every fiber starts as a cell on a seed's surface. After ginning, the seed is pressed for oil and the rest becomes animal feed.",
    x: 224, y: 268, r: 40,
  },
  {
    key: "leaf",
    title: "Leaf",
    label: "Leaf",
    text: "Leaves take in carbon dioxide through pores called stomata and turn it into sugar. That sugar supplies the glucose in every cellulose chain.",
    x: 72, y: 214, r: 46,
  },
  {
    key: "stem",
    title: "Stem",
    label: "Stem",
    text: "Xylem carries water and minerals up from the roots. Phloem carries sugar from the leaves to the growing bolls.",
    x: 150, y: 400, r: 44,
  },
];

export const regionAt = (x: number, y: number): Region | undefined =>
  REGIONS.find((r) => Math.hypot(x - r.x, y - r.y) < r.r);
