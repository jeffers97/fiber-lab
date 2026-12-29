import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { fit, project, type Angles, type Molecule } from "../lib/projection";

const COLORS: Record<string, string> = { C: "#FF6B35", O: "#E63946", N: "#4A90E2", S: "#E9C46A", H: "#CFC8BC" };
const SIZES: Record<string, number> = { C: 7.5, O: 7.5, N: 7.5, S: 9.5, H: 4 };
const NAMES: Record<string, string> = { C: "Carbon", O: "Oxygen", N: "Nitrogen", S: "Sulfur", H: "Hydrogen" };
const START: Angles = { x: 24, y: 18 };
const KEYS: Record<string, [number, number]> = { ArrowLeft: [0, -10], ArrowRight: [0, 10], ArrowUp: [-10, 0], ArrowDown: [10, 0] };

const turn = (a: Angles, dx: number, dy: number): Angles => ({ x: Math.max(-80, Math.min(80, a.x + dx)), y: a.y + dy });

export function MoleculeViewer({ molecule, label }: { molecule: Molecule; label: string }) {
  const [angles, setAngles] = useState(START);
  const [hydrogens, setHydrogens] = useState(false);
  const last = useRef<{ x: number; y: number; t: number } | null>(null);
  const speed = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  useEffect(() => setAngles(START), [molecule]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Lets the molecule coast after a flick, then stops asking for frames. */
  const coast = () => {
    const { x, y } = speed.current;
    if (Math.hypot(x, y) < 0.05) return;
    setAngles((a) => turn(a, x, y));
    speed.current = { x: x * 0.93, y: y * 0.93 };
    frame.current = requestAnimationFrame(coast);
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(frame.current);
    speed.current = { x: 0, y: 0 };
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const move = (e: PointerEvent) => {
    if (!last.current) return;
    const dx = (e.clientY - last.current.y) * 0.5;
    const dy = (e.clientX - last.current.x) * 0.5;
    const frames = Math.max(1, (e.timeStamp - last.current.t) / 16);
    speed.current = { x: dx / frames, y: dy / frames };
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    setAngles((a) => turn(a, dx, dy));
  };
  const up = (e: PointerEvent) => {
    if (!last.current) return;
    const held = e.timeStamp - last.current.t > 80;
    last.current = null;
    if (!held && !matchMedia("(prefers-reduced-motion: reduce)").matches) coast();
  };
  const key = (e: KeyboardEvent) => {
    const step = KEYS[e.key];
    if (!step) return;
    e.preventDefault();
    setAngles((a) => turn(a, ...step));
  };

  const zoom = useMemo(() => fit(molecule, 112), [molecule]);
  const atoms = project(molecule, angles, zoom, hydrogens);
  const byIndex = new Map(atoms.map((a) => [a.index, a]));
  const elements = Object.keys(NAMES).filter((e) => molecule.atoms.some((a) => a.element === e));
  const size = zoom / 12;

  // Bonds and atoms share one back-to-front order, so near parts cover far ones.
  const parts = [
    ...atoms.map((a) => ({ z: a.z, node: "atom" as const, a })),
    ...molecule.bonds.flatMap(([i, j, order]) => {
      const a = byIndex.get(i);
      const b = byIndex.get(j);
      return a && b ? [{ z: Math.min(a.z, b.z) - 0.1, node: "bond" as const, a, b, order, id: `${i}-${j}` }] : [];
    }),
  ].sort((p, q) => p.z - q.z);

  return (
    <div className="viewer">
      <svg
        viewBox="-150 -150 300 300"
        className="molecule"
        role="img"
        aria-label={`3D model: ${label}. Use the arrow keys to turn it.`}
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <defs>
          <radialGradient id="shine" cx="34%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="35%" stopColor="#fff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
          </radialGradient>
        </defs>
        {parts.map((p) => {
          const near = Math.min(1, Math.max(0, (p.z + 60) / 120));
          if (p.node === "bond") {
            const width = 2.6 * size * p.a.scale;
            const tone = `rgb(${[240, 235, 225].map((v) => Math.round(v * (0.28 + near * 0.5))).join()})`;
            const line = { x1: p.a.x, y1: p.a.y, x2: p.b.x, y2: p.b.y, strokeLinecap: "round" as const };
            return p.order === 1 ? (
              <line key={p.id} {...line} stroke={tone} strokeWidth={width} />
            ) : (
              <g key={p.id}>
                <line {...line} stroke={tone} strokeWidth={width * 2.3} />
                <line {...line} stroke="#14100e" strokeWidth={width * 0.7} strokeDasharray={p.order === 1.5 ? "3 2.5" : undefined} />
              </g>
            );
          }
          const r = SIZES[p.a.element] * size * p.a.scale;
          return (
            <g key={p.a.index}>
              <circle cx={p.a.x} cy={p.a.y} r={r} fill={COLORS[p.a.element]} />
              <circle cx={p.a.x} cy={p.a.y} r={r} fill="url(#shine)" />
              <circle cx={p.a.x} cy={p.a.y} r={r} fill="#0a0807" opacity={0.5 * (1 - near)} />
            </g>
          );
        })}
      </svg>
      <ul className="legend">
        {elements.map((e) => (
          <li key={e}>
            <i style={{ background: COLORS[e] }} />
            {NAMES[e]}
          </li>
        ))}
      </ul>
      <label className="check">
        <input type="checkbox" checked={hydrogens} onChange={(e) => setHydrogens(e.target.checked)} />
        Show every hydrogen
      </label>
    </div>
  );
}
