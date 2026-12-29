import molecules from "./molecules.json";
import type { Molecule } from "../lib/projection";

export type FiberKey = "cotton" | "polyester" | "nylon" | "wool" | "silk";

export interface Fiber {
  name: string;
  formula: string;
  formulaNote: string;
  shown: string;
  polymer: string;
  origin: string;
  heat: string;
  /** Moisture regain at 65% relative humidity, in percent. */
  regain: number;
  feel: string;
  swatch: string;
  text: string;
  molecule: Molecule;
}

const shapes = molecules as unknown as Record<FiberKey, Molecule>;

export const FIBERS: Record<FiberKey, Fiber> = {
  cotton: {
    name: "Cotton",
    formula: "(C₆H₁₀O₅)ₙ",
    formulaNote: "repeat unit",
    shown: "Three glucose units",
    polymer: "Cellulose",
    origin: "Natural: seed hairs of Gossypium",
    heat: "Doesn't melt; breaks down from about 150°C",
    regain: 8.5,
    feel: "Soft, breathable, absorbent",
    swatch: "#E8DCC8",
    text: "Cotton is almost pure cellulose, a chain of β-D-glucose units joined by 1,4-glycosidic bonds. Each fiber is one long cell that grew from the seed coat. Crystalline regions carry the load, and the looser amorphous regions take up moisture.",
    molecule: shapes.cotton,
  },
  polyester: {
    name: "Polyester",
    formula: "(C₁₀H₈O₄)ₙ",
    formulaNote: "repeat unit",
    shown: "Two aromatic rings and the glycol link between them",
    polymer: "Polyethylene terephthalate (PET)",
    origin: "Synthetic: from petroleum",
    heat: "Melts at about 260°C",
    regain: 0.4,
    feel: "Smooth, wrinkle-resistant, quick-drying",
    swatch: "#A8B4C8",
    text: "PET is made by condensing ethylene glycol with terephthalic acid. The flat aromatic rings stiffen the chain and let neighbors pack closely. With few places for water to bond, moisture stays between the fibers instead of soaking in.",
    molecule: shapes.polyester,
  },
  nylon: {
    name: "Nylon",
    formula: "(C₁₂H₂₂N₂O₂)ₙ",
    formulaNote: "repeat unit",
    shown: "One repeat unit",
    polymer: "Polyamide 6,6",
    origin: "Synthetic: from petroleum",
    heat: "Melts at about 260°C",
    regain: 4.5,
    feel: "Silky, strong, elastic",
    swatch: "#C8B8D8",
    text: "Nylon 6,6 joins hexamethylenediamine and adipic acid through amide bonds. The N–H of one chain hydrogen-bonds to the C=O of the next, and that regular cross-chain grip is what makes the fiber strong. Wallace Carothers' group at DuPont first made it in 1935.",
    molecule: shapes.nylon,
  },
  wool: {
    name: "Wool",
    formula: "–S–S–",
    formulaNote: "the bridge between chains",
    shown: "Two short protein chains joined by a disulfide bridge",
    polymer: "α-Keratin, a protein",
    origin: "Natural: sheep fleece",
    heat: "Doesn't melt; yellows from about 130°C",
    regain: 15,
    feel: "Warm, resilient, crimped",
    swatch: "#D8C8A8",
    text: "Wool is keratin: coiled protein chains tied together by disulfide bridges between cysteine units. The coils stretch and the bridges pull them back, which gives wool its spring. It can take in a lot of water vapor before it feels wet, and gives off a little heat as it does.",
    molecule: shapes.wool,
  },
  silk: {
    name: "Silk",
    formula: "(Gly-Ala-Gly-Ala-Gly-Ser)ₙ",
    formulaNote: "crystalline repeat",
    shown: "One six-unit repeat, stretched as in a β-sheet",
    polymer: "Fibroin, a protein",
    origin: "Natural: Bombyx mori cocoons",
    heat: "Doesn't melt; breaks down from about 170°C",
    regain: 11,
    feel: "Lustrous, smooth",
    swatch: "#E8D8C0",
    text: "Silk fibroin repeats a short run of glycine, alanine and serine. Those small units let the chains lie almost flat and stack into tight β-sheet crystals, the source of silk's strength. The fiber's rounded-triangle cross-section reflects light like a facet, which gives it luster.",
    molecule: shapes.silk,
  },
};

export const FIBER_KEYS = Object.keys(FIBERS) as FiberKey[];
