import { useState } from "react";
import { formatLength, formatMass, lengthNm, molarMass, unitsAt } from "../lib/cellulose";

/** Glucose rings as flat hexagons; every second one is flipped, as in real cellulose. */
function Ring({ i }: { i: number }) {
  const flip = i % 2 ? -1 : 1;
  const cx = 52 + i * 84;
  const pts = [[-26, 0], [-13, -20], [13, -20], [26, 0], [13, 20], [-13, 20]].map(([x, y]) => `${cx + x},${70 + y * flip}`).join(" ");
  return (
    <g>
      <polygon points={pts} />
      <circle className="oxygen" cx={cx + 13} cy={70 - 20 * flip} r="5" />
      <path d={`M${cx - 13} ${70 - 20 * flip}v${-16 * flip}`} />
      <text x={cx - 13} y={70 - 20 * flip - (flip > 0 ? 22 : -31)}>CH₂OH</text>
      {i < 6 && (
        <>
          <path d={`M${cx + 26} 70h32`} />
          <circle className="oxygen" cx={cx + 42} cy="70" r="5" />
        </>
      )}
    </g>
  );
}

export function CelluloseChain() {
  const [position, setPosition] = useState(1);
  const units = unitsAt(position);
  return (
    <div className="chain">
      <div className="chain-scroll">
        <svg viewBox="0 0 608 140" role="img" aria-label="Glucose rings joined through oxygen atoms, each ring flipped over from the one before">
          {Array.from({ length: 7 }, (_, i) => (
            <Ring key={i} i={i} />
          ))}
        </svg>
      </div>
      <div className="glass builder">
        <label htmlFor="units">
          Chain length <strong>{units.toLocaleString("en-US")} glucose units</strong>
        </label>
        <input id="units" type="range" min="0" max="1" step="0.005" value={position} aria-valuetext={`${units} glucose units`} onChange={(e) => setPosition(Number(e.target.value))} />
        <dl>
          <div>
            <dt>Molar mass</dt>
            <dd>{formatMass(molarMass(units))}</dd>
          </div>
          <div>
            <dt>Length, fully stretched</dt>
            <dd>{formatLength(lengthNm(units))}</dd>
          </div>
        </dl>
        <p>Native cotton averages around 10,000 units per chain. Longer chains make stronger fibers.</p>
      </div>
      <dl className="facts">
        {[
          ["Crystallinity", "65–70%"],
          ["Tensile strength", "287–597 MPa"],
          ["Density", "1.54 g/cm³"],
        ].map(([k, v]) => (
          <div key={k} className="glass">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
