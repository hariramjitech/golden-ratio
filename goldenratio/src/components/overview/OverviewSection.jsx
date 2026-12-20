import { ArrowRight, Check, Image, Palette, Sparkles, Type } from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';
import { DESIGN_TRENDS } from '../../constants/designTrends';

const STUDIOS = [
  {
    id: 'type-scale',
    num: '01',
    title: 'Font Size Calculator',
    desc: 'Enter the one font size you know and get +5 larger / −5 smaller Golden Ratio sizes with exact CSS.',
    cta: 'Open Type Scale',
    Icon: Type,
  },
  {
    id: 'image-lab',
    num: '02',
    title: 'Image Ratio Checker',
    desc: 'Overlay the Golden Spiral or Phi Grid onto any photo, measure composition, and export a clean crop.',
    cta: 'Open Image Checker',
    Icon: Image,
  },
  {
    id: 'fonts',
    num: '03',
    title: 'Fonts & PNG Maker',
    desc: 'Browse 1,700+ DaFont-style fonts (tall, wide, gothic, glitch, script, pixel) and export transparent PNG text with no background.',
    cta: 'Open Fonts Studio',
    Icon: Sparkles,
  },
  {
    id: 'design-lab',
    num: '04',
    title: 'Color Book & Pairings',
    desc: 'Explore 1,280+ fan-deck colors (HEX/RGB/CMYK), closest-HEX matching, WCAG contrast, and scored font pairings.',
    cta: 'Open Color Book',
    Icon: Palette,
  },
];

export default function OverviewSection({ onSelectTab, activeTrendId, onSelectTrend }) {
  return (
    <section aria-label="Golden Ratio Workbench Overview">
      <div className="hero">
        <div className="hero__copy">
          <div>
            <div className="plate-eyebrow">
              <span>PHI ATELIER · DESIGN WORKBENCH</span>
            </div>
            <h1 className="hero__headline">
              Pick a trend. Build in <em>harmony</em>.
            </h1>
            <p className="hero__lead">
              A focused, free studio for graphic &amp; web designers. Choose an aesthetic trend,
              browse <strong>1,280+ fan-deck colors</strong>, check <strong>font pairing match scores</strong>,
              and export <strong>transparent PNG lettering</strong> — zero clutter, zero login.
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onSelectTab('fonts')}
              >
                Make Transparent PNG Text <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('design-lab')}
              >
                Browse Color Book
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('type-scale')}
              >
                Type Scale
              </button>
            </div>
          </div>

          <div className="hero__stats">
            <div>
              <div className="stat-val">1,280+</div>
              <div className="stat-lbl">Fan-deck colors</div>
            </div>
            <div>
              <div className="stat-val">1,700+</div>
              <div className="stat-lbl">DaFont-style fonts</div>
            </div>
            <div>
              <div className="stat-val">No BG</div>
              <div className="stat-lbl">Crisp PNG text</div>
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

      {/* ── Trend Starter Grid ───────────────────────────────────────────── */}
      <div className="overview-section">
        <div className="overview-section__head">
          <div>
            <div className="plate-eyebrow" style={{ marginBottom: '4px' }}>
              <span>MATCH A TREND</span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 500 }}>
              Choose your design direction
            </h2>
          </div>
          <span style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>
            Syncs palette, font style, pairing match &amp; scale ratio across every tab
          </span>
        </div>

        <div className="trend-grid">
          {DESIGN_TRENDS.map((trend) => {
            const isActive = trend.id === activeTrendId;
            return (
              <button
                key={trend.id}
                type="button"
                className={`trend-card ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectTrend(isActive ? null : trend.id)}
              >
                <div
                  className="trend-card__preview"
                  style={{ background: trend.palette.bg, color: trend.palette.ink }}
                >
                  <span
                    className="trend-card__accent-dot"
                    style={{ background: trend.palette.accent }}
                  />
                  <span className="trend-card__sample">{trend.sampleHeadline}</span>
                  {isActive && (
                    <span className="trend-card__check">
                      <Check size={12} /> Active
                    </span>
                  )}
                </div>
                <div className="trend-card__body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <strong>{trend.name}</strong>
                    <span className="match-style-tag">{trend.ratio}×</span>
                  </div>
                  <p>{trend.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Workbench Studios Grid ───────────────────────────────────────── */}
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
