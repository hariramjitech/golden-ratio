import { useCallback, useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Copy, Sparkles, Wand2, XCircle } from 'lucide-react';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import SwatchBookTab from './SwatchBookTab';
import OpenFontsTab from './OpenFontsTab';
import {
  evaluateWcag,
  generateHarmonyPalette,
  getContrastRatio,
  getReadableInk,
  hexToHsl,
  normalizeHex,
  suggestAccessibleForeground,
} from '../../utils/colorMath';

const HARMONY_MODES = [
  { id: 'golden-angle', label: 'Golden Angle (137.5°)' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'split-complementary', label: 'Split-Comp' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'monochromatic', label: 'Monochromatic' },
];

const SEED_PRESETS = ['#B84A27', '#1F4E46', '#1E3A8A', '#926F34', '#7C3AED', '#9E2A2B'];

function HarmonyWheel({ swatches }) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;

  // Build subtle conic-like hue wheel from 24 segments
  const segments = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 36; i += 1) {
      const a1 = ((i * 10 - 90) * Math.PI) / 180;
      const a2 = (((i + 1) * 10 - 90) * Math.PI) / 180;
      const x1 = cx + (radius + 12) * Math.cos(a1);
      const y1 = cy + (radius + 12) * Math.sin(a1);
      const x2 = cx + (radius + 12) * Math.cos(a2);
      const y2 = cy + (radius + 12) * Math.sin(a2);
      arr.push({
        hue: i * 10,
        d: `M ${cx} ${cy} L ${x1} ${y1} A ${radius + 12} ${radius + 12} 0 0 1 ${x2} ${y2} Z`,
      });
    }
    return arr;
  }, [cx, cy]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: '100%', maxWidth: '230px', display: 'block', margin: '0 auto' }}
      aria-label="Color harmony wheel"
    >
      {segments.map((seg) => (
        <path key={seg.hue} d={seg.d} fill={`hsl(${seg.hue}, 62%, 56%)`} opacity="0.22" />
      ))}
      <circle cx={cx} cy={cy} r={radius - 18} fill="var(--paper-elevated)" stroke="var(--rule)" />
      {swatches.map((sw, idx) => {
        const angle = ((sw.hsl.h - 90) * Math.PI) / 180;
        const dist = radius * (0.62 + (sw.hsl.s / 100) * 0.34);
        const x = cx + dist * Math.cos(angle);
        const y = cy + dist * Math.sin(angle);
        return (
          <g key={`${sw.label}-${idx}`}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--ink)" strokeOpacity="0.25" strokeWidth="1.2" />
            <circle cx={x} cy={y} r="10" fill={sw.hex} stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="4" fill="var(--ink)" />
    </svg>
  );
}

export default function DesignLab({ onNotify }) {
  const [subTab, setSubTab] = useState('swatch-book');

  // Harmony state
  const [seedHex, setSeedHex] = useState('#B84A27');
  const [harmonyMode, setHarmonyMode] = useState('golden-angle');

  // Contrast state
  const [fgHex, setFgHex] = useState('#181615');
  const [bgHex, setBgHex] = useState('#F6F3EC');

  // Font pairing studio controls
  const [sampleHeading, setSampleHeading] = useState('Measured rhythm in every letter.');
  const [trackingEm, setTrackingEm] = useState(-0.02);
  const [lineHeightVal, setLineHeightVal] = useState(1.618);

  const swatches = useMemo(() => generateHarmonyPalette(seedHex, harmonyMode), [seedHex, harmonyMode]);
  const contrastRatio = useMemo(() => getContrastRatio(fgHex, bgHex), [fgHex, bgHex]);
  const wcag = useMemo(() => evaluateWcag(contrastRatio), [contrastRatio]);

  const handleCopyHex = useCallback(
    async (hex) => {
      try {
        await navigator.clipboard.writeText(hex);
        onNotify(`Copied ${hex} to clipboard`);
      } catch {
        onNotify(hex);
      }
    },
    [onNotify],
  );

  const handleRandomSeed = useCallback(() => {
    const hue = Math.floor(Math.random() * 360);
    const s = 55 + Math.floor(Math.random() * 30);
    const l = 38 + Math.floor(Math.random() * 20);
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = `hsl(${hue}, ${s}%, ${l}%)`;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    const toHex = (n) => n.toString(16).padStart(2, '0').toUpperCase();
    setSeedHex(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
  }, []);

  const handleSwapColors = useCallback(() => {
    setFgHex(bgHex);
    setBgHex(fgHex);
  }, [bgHex, fgHex]);

  const handleAutoFix = useCallback(
    (target) => {
      const fixed = suggestAccessibleForeground(fgHex, bgHex, target);
      setFgHex(fixed);
      onNotify(`Adjusted ink to ${fixed} to meet ${target}:1 contrast.`);
    },
    [bgHex, fgHex, onNotify],
  );

  const handleSendToContrast = useCallback(() => {
    if (swatches.length < 2) return;
    setBgHex(swatches[0].hex);
    setFgHex(getReadableInk(swatches[0].hex));
    setSubTab('contrast');
    onNotify('Loaded primary swatch into Contrast Checker.');
  }, [onNotify, swatches]);

  const seedHsl = useMemo(() => hexToHsl(seedHex), [seedHex]);

  return (
    <section aria-label="Color Correlation, Contrast and Font Style Design Lab">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>PLATE 04</span>
            <span>·</span>
            <span>COLOR, CONTRAST &amp; TYPE</span>
          </div>
          <h1 className="plate-title">Design Lab</h1>
        </div>
        <p className="plate-desc">
          Build correlated color systems using the <strong>137.5° Golden Angle</strong>, validate
          WCAG AA/AAA text contrast with instant auto-fix, and audition open-source font pairings.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="lab-tabs" role="tablist" aria-label="Design Lab modules">
        {[
          { id: 'swatch-book', label: 'Swatch Book (Print Codes)' },
          { id: 'open-fonts', label: 'Open Fonts & PNG Preview' },
          { id: 'harmony', label: 'Color Correlation' },
          { id: 'contrast', label: 'Contrast Checker (WCAG)' },
          { id: 'fonts', label: 'Font Pairings' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            className={`chip ${subTab === tab.id ? 'is-active' : ''}`}
            style={{ border: 'none' }}
            onClick={() => setSubTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── 0. OPEN PRINT SWATCH BOOK ────────────────────────────────────── */}
      {subTab === 'swatch-book' && (
        <SwatchBookTab
          onNotify={onNotify}
          onSendToContrast={(bg, fg) => {
            setBgHex(bg);
            setFgHex(fg);
            setSubTab('contrast');
            onNotify(`Loaded ${bg} & ${fg} into Contrast Checker.`);
          }}
        />
      )}

      {/* ── 0B. DAFONT-STYLE OPEN FONTS BROWSER ──────────────────────────── */}
      {subTab === 'open-fonts' && <OpenFontsTab onNotify={onNotify} />}

      {/* ── 1. COLOR HARMONY / CORRELATION ───────────────────────────────── */}
      {subTab === 'harmony' && (
        <div className="workbench-grid">
          <aside className="controls-stack">
            <div className="panel">
              <div className="panel__head">
                <span className="panel__title">Seed &amp; Harmony Rule</span>
                <button type="button" className="btn btn--sm" onClick={handleRandomSeed}>
                  <Sparkles size={12} /> Random
                </button>
              </div>
              <div className="panel__body controls-stack">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="color"
                    value={normalizeHex(seedHex)}
                    onChange={(e) => setSeedHex(e.target.value.toUpperCase())}
                    aria-label="Pick seed color"
                  />
                  <input
                    className="input"
                    value={seedHex}
                    onChange={(e) => setSeedHex(e.target.value)}
                    onBlur={(e) => setSeedHex(normalizeHex(e.target.value))}
                    style={{ fontFamily: 'var(--font-mono)' }}
                    aria-label="Seed color hex code"
                  />
                </div>
                <div className="plate-eyebrow" style={{ marginBottom: 0 }}>
                  HSL ({Math.round(seedHsl.h)}°, {Math.round(seedHsl.s)}%, {Math.round(seedHsl.l)}%)
                </div>

                <div className="field">
                  <span className="field__label">Quick Presets</span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {SEED_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSeedHex(p)}
                        aria-label={`Use preset color ${p}`}
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '3px',
                          background: p,
                          border:
                            normalizeHex(seedHex) === p
                              ? '2px solid var(--ink)'
                              : '1px solid var(--rule)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="field">
                  <span className="field__label">Correlation Rule</span>
                  <div className="chip-group">
                    {HARMONY_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`chip ${harmonyMode === m.id ? 'is-active' : ''}`}
                        onClick={() => setHarmonyMode(m.id)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <HarmonyWheel swatches={swatches} />

                <button type="button" className="btn btn--primary" onClick={handleSendToContrast}>
                  Test Primary in Contrast Checker
                </button>
              </div>
            </div>
          </aside>

          <div className="controls-stack">
            <div className="swatch-grid">
              {swatches.map((sw, idx) => (
                <button
                  key={`${sw.label}-${idx}`}
                  type="button"
                  className="swatch-card"
                  onClick={() => handleCopyHex(sw.hex)}
                  title={`Click to copy ${sw.hex}`}
                >
                  <div
                    className="swatch-card__color"
                    style={{ background: sw.hex, color: getReadableInk(sw.hex) }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      {sw.hex} <Copy size={11} />
                    </span>
                  </div>
                  <div className="swatch-card__info">
                    <div className="swatch-card__label">{sw.label}</div>
                    <div className="swatch-card__hsl">
                      hsl({sw.hsl.h}°, {sw.hsl.s}%, {sw.hsl.l}%)
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="panel">
              <div className="panel__head">
                <span className="panel__title">Golden Color Weighting (61.8% / 23.6% / 14.6%)</span>
              </div>
              <div className="panel__body">
                <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                  Apply Golden Ratio area distribution instead of equal stripes: let the primary
                  neutral/field carry <strong>61.8%</strong>, the secondary support{' '}
                  <strong>23.6%</strong>, and the focal accent <strong>14.6%</strong>.
                </p>
                <div className="proportion-bar" aria-label="Golden color proportion preview">
                  <div
                    style={{
                      width: '61.8%',
                      background: swatches[0]?.hex,
                      color: getReadableInk(swatches[0]?.hex || '#FFFFFF'),
                    }}
                  >
                    61.8% Dominant
                  </div>
                  <div
                    style={{
                      width: '23.6%',
                      background: swatches[1]?.hex,
                      color: getReadableInk(swatches[1]?.hex || '#FFFFFF'),
                    }}
                  >
                    23.6%
                  </div>
                  <div
                    style={{
                      width: '14.6%',
                      background: swatches[2]?.hex,
                      color: getReadableInk(swatches[2]?.hex || '#FFFFFF'),
                    }}
                  >
                    14.6%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. WCAG CONTRAST CHECKER ─────────────────────────────────────── */}
      {subTab === 'contrast' && (
        <div className="workbench-grid">
          <aside className="controls-stack">
            <div className="panel">
              <div className="panel__head">
                <span className="panel__title">Foreground &amp; Background</span>
                <button type="button" className="btn btn--sm" onClick={handleSwapColors}>
                  <ArrowLeftRight size={13} /> Swap
                </button>
              </div>
              <div className="panel__body controls-stack">
                <div className="field">
                  <span className="field__label">Text / Foreground</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={normalizeHex(fgHex)}
                      onChange={(e) => setFgHex(e.target.value.toUpperCase())}
                      aria-label="Pick foreground color"
                    />
                    <input
                      className="input"
                      value={fgHex}
                      onChange={(e) => setFgHex(e.target.value)}
                      onBlur={(e) => setFgHex(normalizeHex(e.target.value))}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>

                <div className="field">
                  <span className="field__label">Surface / Background</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={normalizeHex(bgHex)}
                      onChange={(e) => setBgHex(e.target.value.toUpperCase())}
                      aria-label="Pick background color"
                    />
                    <input
                      className="input"
                      value={bgHex}
                      onChange={(e) => setBgHex(e.target.value)}
                      onBlur={(e) => setBgHex(normalizeHex(e.target.value))}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn--sm"
                    style={{ flex: 1 }}
                    onClick={() => handleAutoFix(4.5)}
                  >
                    <Wand2 size={13} /> Auto-Fix AA
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    style={{ flex: 1 }}
                    onClick={() => handleAutoFix(7.0)}
                  >
                    <Wand2 size={13} /> Auto-Fix AAA
                  </button>
                </div>

                <div
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-xs)',
                    background: 'var(--paper-elevated)',
                    border: '1px solid var(--rule)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div className="metric-box__label">Contrast Ratio</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700 }}>
                      {contrastRatio.toFixed(2)} : 1
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      wcag.aaaNormal ? 'badge--pass' : wcag.aaNormal ? 'badge--warn' : 'badge--fail'
                    }`}
                    style={{ fontSize: '13px', padding: '6px 12px' }}
                  >
                    {wcag.grade}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          <div>
            <div className="contrast-preview" style={{ background: bgHex, color: fgHex }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  opacity: 0.85,
                }}
              >
                LIVE LEGIBILITY SPECIMEN
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.8rem, 3.2vw, 2.7rem)',
                  fontWeight: 500,
                  lineHeight: 1.08,
                }}
              >
                Good contrast feels effortless to read.
              </h2>
              <p style={{ maxWidth: '58ch', fontSize: '16px', lineHeight: 1.618 }}>
                Body copy set at 16px requires at least a <strong>4.5 : 1</strong> luminance
                contrast ratio for WCAG AA compliance, and <strong>7.0 : 1</strong> for enhanced AAA
                accessibility.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '6px' }}>
                <span
                  style={{
                    padding: '9px 16px',
                    borderRadius: '3px',
                    background: fgHex,
                    color: bgHex,
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  Primary Action
                </span>
                <span
                  style={{
                    padding: '9px 16px',
                    borderRadius: '3px',
                    border: `1.5px solid ${fgHex}`,
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  Secondary Outline
                </span>
              </div>
            </div>

            <div className="contrast-grades">
              {[
                { label: 'AA Normal (4.5:1)', pass: wcag.aaNormal },
                { label: 'AAA Normal (7.0:1)', pass: wcag.aaaNormal },
                { label: 'AA Large (3.0:1)', pass: wcag.aaLarge },
                { label: 'UI Elements (3.0:1)', pass: wcag.uiComponent },
              ].map((item) => (
                <div key={item.label} className="metric-box">
                  <div className="metric-box__label">{item.label}</div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600,
                      fontSize: '13px',
                      color: item.pass ? 'var(--forest)' : 'var(--danger)',
                    }}
                  >
                    {item.pass ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {item.pass ? 'PASS' : 'FAIL'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 3. FONT STYLE & PAIRING STUDIO ───────────────────────────────── */}
      {subTab === 'fonts' && (
        <div className="controls-stack">
          <div className="panel">
            <div className="panel__body">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr',
                  gap: '16px',
                  alignItems: 'end',
                }}
              >
                <div className="field">
                  <label className="field__label" htmlFor="font-sample-input">
                    Live Specimen Text
                  </label>
                  <input
                    id="font-sample-input"
                    className="input"
                    value={sampleHeading}
                    onChange={(e) => setSampleHeading(e.target.value)}
                  />
                </div>
                <div className="field">
                  <span className="field__label">
                    <span>Letter Spacing</span>
                    <span>{trackingEm.toFixed(3)}em</span>
                  </span>
                  <input
                    type="range"
                    min="-0.05"
                    max="0.06"
                    step="0.005"
                    value={trackingEm}
                    onChange={(e) => setTrackingEm(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <span className="field__label">
                    <span>Body Line Height</span>
                    <span>{lineHeightVal.toFixed(3)}</span>
                  </span>
                  <input
                    type="range"
                    min="1.2"
                    max="1.9"
                    step="0.01"
                    value={lineHeightVal}
                    onChange={(e) => setLineHeightVal(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pairing-grid">
            {FONT_PAIRINGS.map((pair) => (
              <article key={pair.id} className="pairing-card">
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px',
                    }}
                  >
                    <span className="plate-eyebrow" style={{ marginBottom: 0 }}>
                      {pair.name}
                    </span>
                    <span className="badge badge--pass">φ {pair.recommendedRatio}×</span>
                  </div>

                  <h3
                    style={{
                      fontFamily: pair.displayFamily,
                      fontWeight: pair.displayWeight,
                      fontSize: '2.1rem',
                      lineHeight: 1.08,
                      letterSpacing: `${trackingEm}em`,
                      marginBottom: '12px',
                    }}
                  >
                    {sampleHeading}
                  </h3>

                  <p
                    style={{
                      fontFamily: pair.bodyFamily,
                      fontSize: '15px',
                      lineHeight: lineHeightVal,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    Balanced pairing of <strong>{pair.displayName}</strong> for expressive display
                    voice and <strong>{pair.bodyName}</strong> for calm, effortless reading across
                    long paragraphs and compact interfaces.
                  </p>
                </div>

                <div
                  style={{
                    paddingTop: '12px',
                    borderTop: '1px solid var(--rule-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '12px',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <span>{pair.mood}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px' }}>SIL OFL</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
