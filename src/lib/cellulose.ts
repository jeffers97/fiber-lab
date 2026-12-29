/** Molar mass of one anhydroglucose unit, C6H10O5, in g/mol. */
const UNIT_MASS = 162.14;
/** The chain's two ends add up to one water molecule. */
const WATER_MASS = 18.02;
/** Cellulose repeats every two units, 1.038 nm along the chain (cellulose I beta, c axis). */
const UNIT_LENGTH_NM = 1.038 / 2;

export const molarMass = (units: number): number => units * UNIT_MASS + WATER_MASS;
export const lengthNm = (units: number): number => units * UNIT_LENGTH_NM;

/** Slider position 0..1 to a degree of polymerization from 2 to 10,000, evenly spaced by ratio. */
export const unitsAt = (position: number): number => Math.round(2 * 5000 ** Math.min(1, Math.max(0, position)));

export function formatMass(grams: number): string {
  if (grams >= 1e6) return `${(grams / 1e6).toFixed(2)} million g/mol`;
  return `${Math.round(grams).toLocaleString("en-US")} g/mol`;
}

export function formatLength(nm: number): string {
  return nm >= 1000 ? `${(nm / 1000).toFixed(2)} µm` : `${nm.toFixed(nm < 10 ? 1 : 0)} nm`;
}
