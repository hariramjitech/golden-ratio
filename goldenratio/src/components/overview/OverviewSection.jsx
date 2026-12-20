import { ArrowRight, Image, Layers, Palette, Type } from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';

const STUDIOS = [
  {
    id: 'image-lab',
    num: 'PLATE 01',
    title: 'Image Ratio Checker',
    desc: 'Inspect any photo with a live Golden Spiral, Phi Grid, or diagonal armature. Measure exact ratio match, crop to 1.618:1, and learn how to shoot in φ.',
    cta: 'Open Image Lab',
    Icon: Image,
  },
  {
    id: 'type-scale',
    num: 'PLATE 02',
    title: 'Font Size Calculator',
    desc: 'Enter your base font size and step up or down with + / − controls. Auto-compute Display, H1–H3, Subtitle, Body, and Caption with CSS/Tailwind export.',
    cta: 'Open Type Scale',
    Icon: Type,
  },
  {
    id: 'poster-studio',
    num: 'PLATE 03',
    title: 'Poster Design Studio',
    desc: 'Compose exhibition-grade posters locked to Golden Ratio grids (1:1.618, 1.618:1, A-series). Customize copy, color, type, and export crisp high-res PNGs.',
    cta: 'Open Poster Studio',
    Icon: Layers,
  },
  {
    id: 'design-lab',
    num: 'PLATE 04',
    title: 'Color & Design Lab',
    desc: 'Generate Golden Angle (137.5°) and classic color harmonies, verify WCAG AA/AAA contrast with one-click auto-fix, and audition open-source font pairings.',
    cta: 'Open Design Lab',
    Icon: Palette,
  },
];

export default function OverviewSection({ onSelectTab }) {
  return (
    <section aria-label="Golden Ratio Atelier Overview">
      <div className="hero">
        <div className="hero__copy">
          <div>
            <div className="plate-eyebrow">
              <span>MONOGRAPH 1.618</span>
              <span>·</span>
              <span>OPEN DESIGN INSTRUMENTS</span>
            </div>
            <h1 className="hero__headline">
              Proportion is the quiet <em>architecture</em> of good design.
            </h1>
            <p className="hero__lead">
              A complete, no-signup drafting workbench built around the Golden Ratio
              (<strong>φ ≈ 1.618</strong>). Audit photographs, calculate modular typography scales,
              compose balanced posters, and test color correlation &amp; WCAG contrast right in your
              browser.
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onSelectTab('image-lab')}
              >
                Check an Image <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('type-scale')}
              >
                Calculate Font Scale
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('poster-studio')}
              >
                Design a Poster
              </button>
            </div>
          </div>

          <div className="hero__stats">
            <div>
              <div className="stat-val">1.618</div>
              <div className="stat-lbl">Phi (φ) constant</div>
            </div>
            <div>
              <div className="stat-val">61.8 / 38.2</div>
              <div className="stat-lbl">Golden split (%)</div>
            </div>
            <div>
              <div className="stat-val">137.5°</div>
              <div className="stat-lbl">Golden hue angle</div>
            </div>
          </div>
        </div>

        <aside className="hero__diagram" aria-label="Golden Spiral architectural diagram">
          <div className="hero__diagram-top">
            <span>FIG. 01 — GOLDEN RECTANGLE</span>
            <span>a / b = (a + b) / a = φ</span>
          </div>

          <div className="hero__diagram-svg">
            <GoldenOverlaySvg
              width={1618}
              height={1000}
              mode="all"
              color="#E7C271"
              opacity={0.95}
              strokeWidth={4}
            />
          </div>

          <div className="hero__diagram-top">
            <span>0.618 × W · MAJOR FIELD</span>
            <span>0.382 × W · COUNTER</span>
          </div>
        </aside>
      </div>

      <div className="studio-grid">
        {STUDIOS.map((studio) => {
          const { Icon } = studio;
          return (
            <button
              key={studio.id}
              type="button"
              className="studio-card"
              onClick={() => onSelectTab(studio.id)}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}
                >
                  <span className="studio-card__num" style={{ marginBottom: 0 }}>
                    {studio.num}
                  </span>
                  <Icon size={17} color="#B84A27" />
                </div>
                <h2 className="studio-card__title">{studio.title}</h2>
                <p className="studio-card__desc">{studio.desc}</p>
              </div>
              <span className="studio-card__cta">
                {studio.cta} <ArrowRight size={14} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
