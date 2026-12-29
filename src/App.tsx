import { useEffect, useState } from "react";
import { CelluloseChain } from "./components/CelluloseChain";
import { MoleculeViewer } from "./components/MoleculeViewer";
import { PlantMicroscope } from "./components/PlantMicroscope";
import { ProcessTrack } from "./components/ProcessTrack";
import { Section } from "./components/Section";
import { FIBERS, FIBER_KEYS, type FiberKey } from "./data/fibers";

const CHAPTERS = [
  ["lab", "The Fiber Lab"],
  ["anatomy", "Anatomy"],
  ["chemistry", "Chemistry"],
  ["specimens", "Specimens"],
  ["process", "Process"],
  ["about", "About"],
] as const;

const REGAIN_MAX = 16;

export function App() {
  const [chapter, setChapter] = useState<string>("lab");
  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState<FiberKey>("cotton");
  const fiber = FIBERS[selected];

  useEffect(() => {
    const onScroll = () => {
      const page = document.documentElement;
      setProgress(page.scrollTop / Math.max(1, page.scrollHeight - page.clientHeight));
      const middle = page.clientHeight / 2;
      const current = CHAPTERS.findLast(([id]) => document.getElementById(id)!.getBoundingClientRect().top < middle);
      setChapter(current?.[0] ?? "lab");
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />
      <header>
        <a className="pill logo" href="#lab">
          GoodHeat
        </a>
        <a className="pill specimen" href="#specimens" aria-label={`Specimen: ${fiber.name}, ${fiber.regain}% moisture regain`}>
          <i style={{ background: fiber.swatch }} />
          <span>
            <small>Moisture regain</small>
            {fiber.name} {fiber.regain}%
          </span>
          <span className="gauge">
            <b style={{ left: `${(fiber.regain / REGAIN_MAX) * 100}%` }} />
          </span>
        </a>
      </header>
      <nav className="pill" aria-label="Chapters">
        {CHAPTERS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={id === chapter ? "on" : ""} aria-current={id === chapter || undefined}>
            <span>{label}</span>
            <i />
          </a>
        ))}
      </nav>

      <main>
        <Section id="lab" chapter="The Fiber Lab">
          <h1>
            Know Your
            <br />
            <em>Fabric.</em>
          </h1>
          <p className="lead">
            Every thread has a molecular story. Explore the chemistry, structure and science behind the fabrics that touch your skin, from cotton plant to finished garment.
          </p>
          <div className="hair" />
          <dl className="glass stats">
            {[
              ["95%", "Cellulose in cotton"],
              ["7,000", "Years of cotton use"],
              ["500k", "Fibers per boll"],
            ].map(([n, label]) => (
              <div key={label}>
                <dd>{n}</dd>
                <dt>{label}</dt>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="anatomy" chapter="Anatomy">
          <h2>
            Under the <em>Microscope</em>
          </h2>
          <p className="lead">
            <i>Gossypium hirsutum</i>, upland cotton. Move the lens across the plant to see what each part looks like up close.
          </p>
          <PlantMicroscope />
        </Section>

        <Section id="chemistry" chapter="Chemistry">
          <h2>
            Cellulose: The <em>Backbone</em>
          </h2>
          <p className="lead">
            Cotton is a straight chain of β-D-glucose. Each ring is flipped relative to the last, which keeps the chain flat enough to stack and hydrogen-bond into crystals.
          </p>
          <CelluloseChain />
        </Section>

        <Section id="specimens" chapter="Specimens">
          <h2>
            Fabric <em>Chemistries</em>
          </h2>
          <p className="lead">Each model is a computed 3D structure of a short piece of the fiber's polymer. Drag it to turn it.</p>
          <div className="pill tabs" role="group" aria-label="Fiber">
            {FIBER_KEYS.map((key) => (
              <button key={key} className={key === selected ? "on" : ""} aria-pressed={key === selected} onClick={() => setSelected(key)}>
                {FIBERS[key].name}
              </button>
            ))}
          </div>
          <div className="specimens">
            <div className="glass model">
              <MoleculeViewer molecule={fiber.molecule} label={`${fiber.name}, ${fiber.shown.toLowerCase()}`} />
              <div className="formula">{fiber.formula}</div>
              <p>
                {fiber.shown}. Formula: {fiber.formulaNote}.
              </p>
              <div className="swatch" style={{ background: fiber.swatch }} />
            </div>
            <div className="glass sheet">
              <h3>{fiber.name}</h3>
              <p>{fiber.text}</p>
              <dl>
                {[
                  ["Polymer", fiber.polymer],
                  ["Origin", fiber.origin],
                  ["Heat", fiber.heat],
                  ["Moisture regain", `${fiber.regain}% at 65% humidity`],
                  ["Hand feel", fiber.feel],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        <Section id="process" chapter="Process">
          <h2>
            From Boll to <em>Body</em>
          </h2>
          <p className="lead">Eight stages, each a mix of chemistry and craft. Drag along the track or pick a stage.</p>
          <ProcessTrack />
        </Section>

        <Section id="about" chapter="About">
          <h2>
            Built With
            <br />
            <em>Intention.</em>
          </h2>
          <p className="lead">
            GoodHeat is fabric-first fashion. Understanding what touches your skin, down to the molecule, changes how you think about what you wear.
          </p>
          <div className="links">
            <a href="https://goodheat.life">goodheat.life</a>
            <a href="https://github.com/jeffers97/fiber-lab">Code and sources</a>
          </div>
          <footer>
            <strong>GoodHeat</strong>
            <span>A SpaceWare Systems venture</span>
            <span>Founded in Philadelphia, 2017</span>
          </footer>
        </Section>
      </main>
    </>
  );
}
