import { ArrowRight, Image, Palette, Type } from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';

const STUDIOS = [
  {
    id: 'type-scale',
    num: '01',
    title: 'Font Size Calculator',
    desc: 'Enter the one font size you already know (like H1 = 50px or Body = 24px). Instantly get the +5 larger and −5 smaller Golden Ratio sizes with formulas.',
    cta: 'Open Type Scale',
    Icon: Type,
  },
  {
    id: 'image-lab',
    num: '02',
    title: 'Image Ratio Checker',
    desc: 'Upload any photo, overlay the Golden Spiral or Phi Grid, check how close it is to 1.618:1, and export a clean cropped PNG.',
    cta: 'Open Image Checker',
    Icon: Image,
  },
  {
    id: 'design-lab',
    num: '03',
    title: 'Color & Open Fonts',
    desc: 'Browse the print swatch book (HEX, RGB, CMYK), preview free open-source fonts with your own text, check WCAG contrast, and build color harmonies.',
    cta: 'Open Color & Fonts',
    Icon: Palette,
  },
];

export default function OverviewSection({ onSelectTab }) {
  return (
    <section aria-label="Golden Ratio Workbench Overview">
      <div className="hero">
        <div className="hero__copy">
          <div>
            <div className="plate-eyebrow">
              <span>GOLDEN RATIO · 1 : 1.618</span>
            </div>
            <h1 className="hero__headline">
              Pick one size. Get the <em>rest</em> in harmony.
            </h1>
            <p className="hero__lead">
              A simple, free workbench built around the Golden Ratio (<strong>φ = 1.618</strong>).
              Stop guessing font sizes, check photo composition, pick print-ready color codes, and
              test open-source fonts — no signup required.
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onSelectTab('type-scale')}
              >
                Calculate Font Sizes <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('image-lab')}
              >
                Check an Image
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('design-lab')}
              >
                Colors &amp; Fonts
              </button>
            </div>
          </div>

          <div className="hero__stats">
            <div>
              <div className="stat-val">1.618</div>
              <div className="stat-lbl">Phi (φ) ratio</div>
            </div>
            <div>
              <div className="stat-val">±5 Steps</div>
              <div className="stat-lbl">Up &amp; down scale</div>
            </div>
            <div>
              <div className="stat-val">Free</div>
              <div className="stat-lbl">No login needed</div>
            </div>
          </div>
        </div>

        <aside className="hero__diagram" aria-label="Golden Spiral architectural diagram">
          <div className="hero__diagram-top">
            <span>GOLDEN RECTANGLE</span>
            <span>a / b = 1.618</span>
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
            <span>61.8% MAJOR</span>
            <span>38.2% MINOR</span>
          </div>
        </aside>
      </div>

      <div className="studio-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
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
