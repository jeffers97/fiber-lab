import { describe, expect, it } from "vitest";
import { FIBERS, FIBER_KEYS } from "../data/fibers";
import { REGIONS, regionAt } from "../data/plant";
import { formatLength, formatMass, lengthNm, molarMass, unitsAt } from "./cellulose";
import { fit, project } from "./projection";

describe("cellulose chain", () => {
  it("matches known small sugars", () => {
    expect(molarMass(1)).toBeCloseTo(180.16, 1); // glucose
    expect(molarMass(2)).toBeCloseTo(342.3, 1); // cellobiose
  });
  it("gives a cotton-length chain", () => {
    expect(formatMass(molarMass(10000))).toBe("1.62 million g/mol");
    expect(formatLength(lengthNm(10000))).toBe("5.19 µm");
  });
  it("runs the slider from 2 to 10,000", () => {
    expect([unitsAt(-1), unitsAt(0), unitsAt(1), unitsAt(2)]).toEqual([2, 2, 10000, 10000]);
  });
});

describe("molecules", () => {
  const VALENCE: Record<string, number> = { H: 1, O: 2, S: 2, N: 3, C: 4 };
  it.each(FIBER_KEYS)("%s has full valences and sensible bond lengths", (key) => {
    const { atoms, bonds } = FIBERS[key].molecule;
    const used = atoms.map(() => 0);
    for (const [a, b, order] of bonds) {
      used[a] += order;
      used[b] += order;
      const d = Math.hypot(...atoms[a].xyz.map((v, i) => v - atoms[b].xyz[i]));
      expect(d).toBeGreaterThan(0.9);
      expect(d).toBeLessThan(2.15); // the longest bond here is S-S, about 2.05
    }
    atoms.forEach((atom, i) => expect(used[i]).toBe(VALENCE[atom.element]));
  });
  it("keep no atoms on top of each other", () => {
    for (const key of FIBER_KEYS) {
      const { atoms } = FIBERS[key].molecule;
      atoms.forEach((a, i) =>
        atoms.slice(i + 1).forEach((b) => expect(Math.hypot(...a.xyz.map((v, k) => v - b.xyz[k]))).toBeGreaterThan(0.9)),
      );
    }
  });
});

describe("projection", () => {
  it("sorts back to front and stays inside the frame at any angle", () => {
    for (const key of FIBER_KEYS) {
      const { molecule } = FIBERS[key];
      for (let y = 0; y < 360; y += 30) {
        const placed = project(molecule, { x: 35, y }, fit(molecule, 112), true);
        expect(placed).toHaveLength(molecule.atoms.length);
        placed.forEach((p, i) => {
          expect(Math.hypot(p.x, p.y)).toBeLessThan(150);
          if (i) expect(p.z).toBeGreaterThanOrEqual(placed[i - 1].z);
        });
      }
    }
  });
  it("hides only hydrogens on carbon", () => {
    const { molecule } = FIBERS.cotton;
    const placed = project(molecule, { x: 0, y: 0 }, 1, false);
    expect(placed.filter((p) => p.element === "H")).toHaveLength(11); // the hydroxyl hydrogens
  });
});

describe("plant", () => {
  it("finds each region at its own center, and nothing in empty space", () => {
    for (const r of REGIONS) expect(regionAt(r.x, r.y)?.key).toBe(r.key);
    expect(regionAt(30, 30)).toBeUndefined();
  });
});
