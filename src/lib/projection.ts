export interface Atom {
  element: string;
  xyz: [number, number, number];
  onCarbon?: boolean;
}

export interface Molecule {
  atoms: Atom[];
  bonds: [number, number, number][];
}

export interface Angles {
  x: number;
  y: number;
}

export interface Placed {
  index: number;
  element: string;
  x: number;
  y: number;
  z: number;
  scale: number;
}

const FOCAL = 420;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Pixels per angstrom that let the molecule turn freely inside a circle of the given radius. */
export function fit(molecule: Molecule, radius: number): number {
  return radius / Math.max(...molecule.atoms.map((a) => Math.hypot(...a.xyz)));
}

/** Turns the molecule (y first, then x) and applies perspective. Atoms come back farthest first. */
export function project(molecule: Molecule, angles: Angles, zoom: number, hydrogens: boolean): Placed[] {
  const [cx, sx, cy, sy] = [Math.cos(rad(angles.x)), Math.sin(rad(angles.x)), Math.cos(rad(angles.y)), Math.sin(rad(angles.y))];
  return molecule.atoms
    .map((atom, index) => {
      const [ax, ay, az] = atom.xyz.map((v) => v * zoom) as [number, number, number];
      const x = ax * cy + az * sy;
      const depth = -ax * sy + az * cy;
      const y = ay * cx - depth * sx;
      const z = ay * sx + depth * cx;
      const scale = FOCAL / (FOCAL - z);
      return { index, element: atom.element, hidden: atom.onCarbon && !hydrogens, x: x * scale, y: -y * scale, z, scale };
    })
    .filter((a) => !a.hidden)
    .sort((a, b) => a.z - b.z);
}
