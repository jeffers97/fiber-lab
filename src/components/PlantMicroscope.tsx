import { useEffect, useRef, useState, type PointerEvent } from "react";
import { REGIONS, regionAt, type RegionKey } from "../data/plant";

const LENS = 46;
const FIRST = REGIONS.find((r) => r.key === "seed")!;
const START = { x: FIRST.x, y: FIRST.y };

export function PlantMicroscope() {
  const [lens, setLens] = useState(START);
  const target = useRef(START);
  const frame = useRef(0);
  const region = regionAt(lens.x, lens.y);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Eases the lens to its target, then stops asking for frames. */
  const moveTo = (x: number, y: number) => {
    target.current = { x: Math.max(30, Math.min(270, x)), y: Math.max(30, Math.min(470, y)) };
    cancelAnimationFrame(frame.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setLens(target.current);
    const step = () =>
      setLens((p) => {
        const t = target.current;
        if (Math.hypot(t.x - p.x, t.y - p.y) < 0.5) return t;
        frame.current = requestAnimationFrame(step);
        return { x: p.x + (t.x - p.x) * 0.22, y: p.y + (t.y - p.y) * 0.22 };
      });
    frame.current = requestAnimationFrame(step);
  };

  const follow = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    moveTo(((e.clientX - box.left) / box.width) * 300, ((e.clientY - box.top) / box.height) * 500);
  };

  return (
    <div className="microscope">
      <svg
        viewBox="0 0 300 500"
        className="plant"
        role="img"
        aria-label="Drawing of a cotton plant with a movable magnifying lens"
        onPointerDown={follow}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons) && follow(e)}
      >
        <Plant />
        {REGIONS.filter((r) => r !== region).map((r) => (
          <circle key={r.key} className="hint" cx={r.x} cy={r.y} r="6" />
        ))}
        <clipPath id="lens">
          <circle r={LENS} />
        </clipPath>
        <g transform={`translate(${lens.x} ${lens.y})`} pointerEvents="none">
          <g clipPath="url(#lens)">
            <circle r={LENS} fill="#0b0908" />
            <Magnified kind={region?.key} />
          </g>
          <circle className="rim" r={LENS} />
          <circle className="rim-glow" r={LENS + 3} />
        </g>
      </svg>
      <div className="microscope-side">
        <div className={`glass lens-panel ${region ? "on" : ""}`} aria-live="polite">
          <h3>{region?.title ?? "Nothing under the lens"}</h3>
          <p>{region?.text ?? "Move the lens onto a glowing ring, or pick a part below."}</p>
        </div>
        <div className="chips">
          {REGIONS.map((r) => (
            <button key={r.key} className={r === region ? "on" : ""} aria-pressed={r === region} onClick={() => moveTo(r.x, r.y)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const LEAF = "M0 0C-8 -14 -26 -12 -44 -24C-34 -30 -30 -34 -30 -42C-18 -40 -12 -44 0 -66C12 -44 18 -40 30 -42C30 -34 34 -30 44 -24C26 -12 8 -14 0 0Z";
const VEINS = "M0 0V-54M0 -8L-34 -24M0 -8L34 -24M0 -16L-24 -36M0 -16L24 -36";

function Leaf({ x, y, turn, size = 1 }: { x: number; y: number; turn: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path d={LEAF} fill="#54763f" />
      <path d="M0 0C8 -14 26 -12 44 -24C34 -30 30 -34 30 -42C18 -40 12 -44 0 -66Z" fill="#6b8f50" />
      <path d={VEINS} fill="none" stroke="#a9c48c" strokeWidth="1" opacity="0.55" />
    </g>
  );
}

function Boll({ x, y, size = 1, seeds = false }: { x: number; y: number; size?: number; seeds?: boolean }) {
  const locks = [[-20, -4, 21], [20, -4, 21], [0, -22, 22], [0, 6, 21]];
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 40C-26 34 -44 16 -46 -12C-34 -4 -26 2 -18 14C-14 6 -8 2 0 0C8 2 14 6 18 14C26 2 34 -4 46 -12C44 16 26 34 0 40Z" fill="#6f5534" />
      {locks.map(([cx, cy, r]) => (
        <g key={`${cx}${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill="#d9d0c0" />
          <circle cx={cx - 2} cy={cy - 3} r={r - 3} fill="#f7f2e9" />
        </g>
      ))}
      {seeds && [[-20, -4, 20], [20, -4, -24], [0, -24, 0], [0, 6, 90]].map(([cx, cy, a]) => (
        <g key={`s${cx}${cy}`} transform={`translate(${cx} ${cy}) rotate(${a})`}>
          <ellipse rx="6" ry="9" fill="#4a3019" />
          <ellipse cx="-1.5" cy="-2" rx="2.5" ry="5" fill="#80592f" />
        </g>
      ))}
      <path d="M0 40C-14 36 -30 26 -38 8C-24 14 -10 22 0 40C10 22 24 14 38 8C30 26 14 36 0 40Z" fill="#8b6b40" />
    </g>
  );
}

function Plant() {
  return (
    <g>
      <g fill="none" strokeLinecap="round">
        <path d="M150 492C154 400 144 300 146 118" stroke="#46602f" strokeWidth="9" />
        <path d="M148 492C152 400 142 300 144 118" stroke="#6f8f52" strokeWidth="3" />
        <path d="M147 330C176 326 206 322 222 302" stroke="#5a7a40" strokeWidth="5" />
        <path d="M146 262C124 258 104 252 88 240" stroke="#5a7a40" strokeWidth="4" />
        <path d="M150 412C120 404 94 396 74 380" stroke="#5a7a40" strokeWidth="4" />
        <path d="M151 432C184 428 206 424 224 412" stroke="#5a7a40" strokeWidth="4" />
      </g>
      <Leaf x={92} y={246} turn={-42} size={1.15} />
      <Leaf x={78} y={384} turn={-62} />
      <Leaf x={220} y={416} turn={58} />
      <Leaf x={146} y={176} turn={52} size={0.7} />
      <Boll x={142} y={84} />
      <Boll x={224} y={268} size={0.82} seeds />
      <path d="M172 78C196 70 204 104 222 112S238 150 258 158" fill="none" stroke="#f7f2e9" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

/** What the lens shows, drawn around its center. */
function Magnified({ kind }: { kind?: RegionKey }) {
  if (kind === "boll")
    return (
      <g fill="none" strokeLinecap="round">
        {Array.from({ length: 16 }, (_, i) => {
          const y = -48 + i * 6.4;
          const bend = ((i * 37) % 23) - 11;
          return <path key={i} d={`M-50 ${y}C-20 ${y + bend} 16 ${y - bend} 50 ${y + bend / 2}`} stroke={i % 3 ? "#cfc6b6" : "#f7f2e9"} strokeWidth={i % 3 ? 1.6 : 2.8} />;
        })}
      </g>
    );
  if (kind === "fiber")
    return (
      <g>
        <path d="M-50 -30C-34 -40 -26 -20 -12 -30S12 -20 24 -30S40 -20 50 -30V-14C40 -6 34 -22 22 -14S0 -22 -12 -14S-34 -6 -50 -16Z" fill="#e9e1d2" />
        <path d="M-32 -34L-20 -14M4 -28L14 -16M34 -28L44 -12" stroke="#a89a80" strokeWidth="1.5" />
        <path d="M-26 14C-24 0 -6 0 4 4S26 6 27 17S14 36 0 33S-28 30 -26 14Z" fill="#f7f2e9" stroke="#c8a870" strokeWidth="1.5" />
        <path d="M-20 15C-18 6 -5 6 3 10S20 12 21 18S12 29 0 27S-22 26 -20 15Z" fill="none" stroke="#d9c7a0" />
        <path d="M-12 16C-4 12 6 17 13 19C5 22 -5 21 -12 16Z" fill="#1a120c" />
        <text y="43" textAnchor="middle">lumen</text>
      </g>
    );
  if (kind === "seed")
    return (
      <g>
        <g stroke="#f7f2e9" strokeWidth="1.1" strokeLinecap="round">
          {Array.from({ length: 44 }, (_, i) => {
            const a = (i / 44) * Math.PI * 2;
            return <path key={i} d={`M${Math.cos(a) * 17} ${Math.sin(a) * 24}Q${Math.cos(a + 0.2) * 34} ${Math.sin(a + 0.2) * 38} ${Math.cos(a + 0.08) * 52} ${Math.sin(a + 0.08) * 52}`} fill="none" />;
          })}
        </g>
        <ellipse rx="18" ry="25" fill="#4a3019" />
        <ellipse rx="13" ry="20" fill="#d8bf8e" />
        <path d="M-7 -12C2 -8 6 -2 0 4S-6 14 5 15" fill="none" stroke="#9a7a45" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  if (kind === "leaf")
    return (
      <g>
        <rect x="-50" y="-50" width="100" height="100" fill="#54763f" />
        <path d="M-50 -18Q-30 -30 -12 -14T24 -22T50 -10M-50 20Q-26 8 -6 22T30 16T50 26M-16 -50Q-24 -32 -12 -14T-6 22T-14 50M22 -50Q16 -36 24 -22T30 16T24 50" fill="none" stroke="#3c582b" strokeWidth="1.5" />
        {[[-28, -34, 20], [4, 2, -30], [38, -34, 40], [-30, 4, 60], [8, 38, 10], [6, -36, 90]].map(([x, y, a]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
            <ellipse rx="9.5" ry="6.5" fill="#8fb26c" />
            <ellipse rx="5.5" ry="1.8" fill="#14200d" />
          </g>
        ))}
      </g>
    );
  if (kind === "stem")
    return (
      <g>
        <rect x="-50" y="-50" width="100" height="100" fill="#3d5229" />
        {[-34, -20, -6].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="-50" width="11" height="100" fill="#c8a870" />
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={`M${x - 5} ${-50 + i * 8}q5.5 4 11 0`} fill="none" stroke="#7d5f35" strokeWidth="1.8" />
            ))}
          </g>
        ))}
        {[14, 28].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="-50" width="10" height="100" fill="#9cbc78" />
            {[-24, 4, 32].map((y) => (
              <path key={y} d={`M${x - 5} ${y}h10`} stroke="#33471f" strokeWidth="3" strokeDasharray="1.8 1.4" />
            ))}
          </g>
        ))}
      </g>
    );
  return <circle r="30" fill="none" stroke="rgba(240,235,225,0.15)" strokeDasharray="3 6" />;
}
