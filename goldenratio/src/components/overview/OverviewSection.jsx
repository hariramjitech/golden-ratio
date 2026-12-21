import {
  ArrowRight,
  Copy,
  ExternalLink,
  Heart,
  Image,
  Palette,
  Sparkles,
  Type,
} from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';
import { FREE_FONT_LIBRARIES } from '../../constants/openFonts';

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
    desc: 'Browse 1,700+ DaFont-style fonts with Outline, Retro 3D, Glow & Gradient styles. Copy PNG straight into Canva or save with no background.',
    cta: 'Open Fonts Studio',
    Icon: Sparkles,
  },
  {
    id: 'design-lab',
    num: '04',
    title: 'Color Book & Pairings',
    desc: 'Explore 1,290 fan-deck colors (HEX/RGB/CMYK), closest-HEX matching, WCAG contrast, and scored font pairings.',
    cta: 'Open Color Book',
    Icon: Palette,
  },
];

const CANVA_STEPS = [
  {
    step: '01',
    title: 'Pick a Font & Style',
    text: 'Browse rare tall, gothic, wide, glitch, script, or pixel fonts Canva does not include.',
  },
  {
    step: '02',
    title: 'Style & Export No-BG PNG',
    text: 'Type your poster text, add Outline, Shadow, Retro 3D, Glow, or Gradient, and click Copy PNG or PNG (No BG).',
  },
  {
    step: '03',
    title: 'Paste Right Into Canva',
    text: 'Press Ctrl+V in Canva (or drag the PNG in). Paste matching HEX codes from the Color Book into Canva brand colors.',
  },
];

const CANVAS_SIZES = [
  { label: 'Instagram Post', size: '1080 × 1350', ratio: '4 : 5' },
  { label: 'Story / Reel Cover', size: '1080 × 1920', ratio: '9 : 16' },
  { label: 'YouTube Thumbnail', size: '1280 × 720', ratio: '16 : 9' },
  { label: 'Presentation Slide', size: '1920 × 1080', ratio: '16 : 9' },
  { label: 'Print Poster (A4)', size: '2480 × 3508', ratio: '1 : 1.414' },
  { label: 'Golden Banner', size: '1618 × 1000', ratio: '1.618 : 1' },
];

export default function OverviewSection({ onSelectTab, onNotify }) {
  const handleCopySize = async (item) => {
    const clean = item.size.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(clean);
      onNotify?.(`Copied ${item.label}: ${clean}px`);
    } catch {
      onNotify?.(`${item.label}: ${item.size}px`);
    }
  };

  return (
    <section aria-label="Golden Ratio Workbench Overview">
      <div className="hero">
        <div className="hero__copy">
          <div>
            <div className="plate-eyebrow">
              <span>BUILT FOR CANVA, GRAPHIC &amp; WEB DESIGNERS</span>
            </div>
            <h1 className="hero__headline">
              Create what Canva <em>can&apos;t</em>. Free forever.
            </h1>
            <p className="hero__lead">
              Many creators design in Canva but hit walls with missing fonts, custom lettering styles,
              color books, and true proportions. <strong>PHI Atelier</strong> gives every indie
              designer those creative superpowers — <strong>no paywall, no login, no clutter</strong>.
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onSelectTab('fonts')}
              >
                Create Custom PNG Text <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onSelectTab('design-lab')}
              >
                Open 1,290-Color Book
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
              <div className="stat-val">1,290</div>
              <div className="stat-lbl">Fan-deck colors</div>
            </div>
            <div>
              <div className="stat-val">1,700+</div>
              <div className="stat-lbl">Free custom fonts</div>
            </div>
            <div>
              <div className="stat-val">Ctrl+V</div>
              <div className="stat-lbl">Paste PNG to Canva</div>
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

      {/* ── Vision & Mission + 3-Step Canva Workflow ─────────────────────── */}
      <div className="mission-banner">
        <div className="mission-banner__head">
          <span className="mission-banner__badge">
            <Heart size={12} /> Our Vision &amp; Mission
          </span>
          <h2>Pro-grade design craft should never be locked behind expensive tools.</h2>
          <p>
            Whether you build posters in Canva, brands in Figma, or sites on the web, you deserve
            rare expressive fonts, full print color references, real typography ratios, and instant
            transparent PNG assets — all running privately right inside your browser.
          </p>
        </div>

        <div className="canva-steps">
          {CANVA_STEPS.map((item) => (
            <div key={item.step} className="canva-step">
              <span className="canva-step__num">{item.step}</span>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Workbench Studios Grid ───────────────────────────────────────── */}
      <div className="studio-grid" style={{ marginBottom: 'var(--space-5)' }}>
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
                  <Icon size={17} color="var(--accent)" />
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

      {/* ── Friendly Quick Resources (Sizes + Free Font Foundries) ───────── */}
      <div className="resource-split">
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title">Quick Canva &amp; Poster Sizes</span>
            <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Click to copy</span>
          </div>
          <div className="panel__body">
            <div className="size-cheat-grid">
              {CANVAS_SIZES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="size-cheat-card"
                  onClick={() => handleCopySize(item)}
                >
                  <span className="size-cheat-card__label">{item.label}</span>
                  <strong className="size-cheat-card__val">{item.size}</strong>
                  <span className="size-cheat-card__meta">
                    {item.ratio} <Copy size={10} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel panel--paper">
          <div className="panel__head">
            <span className="panel__title">Trusted Free Font Libraries</span>
            <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Commercial safe</span>
          </div>
          <div className="panel__body">
            <div className="font-lib-grid">
              {FREE_FONT_LIBRARIES.map((lib) => (
                <a
                  key={lib.name}
                  href={lib.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-lib-card"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '12.5px' }}>{lib.name}</strong>
                    <ExternalLink size={11} color="var(--ink-muted)" />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent)' }}>
                    {lib.count}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
