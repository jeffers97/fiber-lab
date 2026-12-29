import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { STEPS } from "../data/steps";

export function ProcessTrack() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % STEPS.length), 4500);
    return () => clearInterval(timer);
  }, [playing]);

  const pick = (i: number) => {
    setPlaying(false);
    setActive(Math.max(0, Math.min(STEPS.length - 1, i)));
  };
  const drag = (e: PointerEvent) => {
    const box = track.current!.getBoundingClientRect();
    pick(Math.floor(((e.clientX - box.left) / box.width) * STEPS.length));
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowRight: active + 1, ArrowUp: active + 1, ArrowLeft: active - 1, ArrowDown: active - 1, Home: 0, End: STEPS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
  };

  const at = (i: number) => `${((i + 0.5) / STEPS.length) * 100}%`;
  return (
    <div className="process">
      <div className="process-title" aria-hidden="true">
        <span>
          {active + 1} / {STEPS.length}
        </span>
        <strong>{STEPS[active].name}</strong>
      </div>
      <div
        ref={track}
        className="track"
        role="slider"
        tabIndex={0}
        aria-label="Stage of making a cotton garment"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={active + 1}
        aria-valuetext={STEPS[active].name}
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragging.current = true;
          drag(e);
        }}
        onPointerMove={(e) => dragging.current && drag(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div className="track-fill" style={{ width: at(active) }} />
        {STEPS.map((s, i) => (
          <span key={s.name} className={`node ${i === active ? "on" : i < active ? "past" : ""}`} style={{ left: at(i) }}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="stages">
        {STEPS.map((s, i) => (
          <button key={s.name} className={i === active ? "on" : ""} aria-pressed={i === active} onClick={() => pick(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="process-text" aria-live={playing ? "off" : "polite"}>
        {STEPS[active].text}
      </p>
      <button className="play" onClick={() => setPlaying(!playing)}>
        {playing ? "Pause" : "Play all stages"}
      </button>
    </div>
  );
}
