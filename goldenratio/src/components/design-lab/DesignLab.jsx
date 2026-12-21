import { useCallback, useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Copy, Sparkles, Wand2, XCircle } from 'lucide-react';
import SwatchBookTab from './SwatchBookTab';
import FontPairingPosterTab from './FontPairingPosterTab';
import { OPEN_SWATCH_BOOK } from '../../constants/swatchBook';
import {
  evaluateWcag,
  generateHarmonyPalette,
  getContrastRatio,
  getReadableInk,
  hexToHsl,
  hslToHex,
  isValidHex,
  normalizeHex,
  suggestAccessibleForeground,
} from '../../utils/colorMath';

const DESIGN_TABS = [
  { id: 'swatch-book', label: `Color Book (${OPEN_SWATCH_BOOK.length.toLocaleString()})` },
  { id: 'harmony', label: 'Color Harmony' },
  { id: 'contrast', label: 'Contrast (WCAG)' },
  { id: 'fonts', label: 'Pairings & Poster' },
];

const HARMONY_MODES = [
  { id: 'golden-angle', label: 'Golden Angle (137.5°)' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'split-complementary', label: 'Split-Comp' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'monochromatic', label: 'Monochromatic' },
];

const SEED_PRESETS = ['#B84A27', '#1F4E46', '#1E3A8A', '#926F34', '#7C3AED', '#9E2A2B'];

const WHEEL_SIZE = 220;
const WHEEL_CX = WHEEL_SIZE / 2;
const WHEEL_CY = WHEEL_SIZE / 2;
const WHEEL_RADIUS = 84;
// Build subtle conic-like hue wheel from 36 segments (10° each)
const WHEEL_SEGMENTS = Array.from({ length: 36 }, (_, i) => {
  const a1 = ((i * 10 - 90) * Math.PI) / 180;
  const a2 = (((i + 1) * 10 - 90) * Math.PI) / 180;
  const x1 = WHEEL_CX + (WHEEL_RADIUS + 12) * Math.cos(a1);
  const y1 = WHEEL_CY + (WHEEL_RADIUS + 12) * Math.sin(a1);
  const x2 = WHEEL_CX + (WHEEL_RADIUS + 12) * Math.cos(a2);
  const y2 = WHEEL_CY + (WHEEL_RADIUS + 12) * Math.sin(a2);
  return {
    hue: i * 10,
    d: `M ${WHEEL_CX} ${WHEEL_CY} L ${x1} ${y1} A ${WHEEL_RADIUS + 12} ${WHEEL_RADIUS + 12} 0 0 1 ${x2} ${y2} Z`,
  };
});

function HarmonyWheel({ swatches }) {
  return (
    <svg
      viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
      style={{ width: '100%', maxWidth: '230px', display: 'block', margin: '0 auto' }}
      aria-label="Color harmony wheel"
    >
      {WHEEL_SEGMENTS.map((seg) => (
        <path key={seg.hue} d={seg.d} fill={`hsl(${seg.hue}, 62%, 56%)`} opacity="0.22" />
      ))}
      <circle cx={WHEEL_CX} cy={WHEEL_CY} r={WHEEL_RADIUS - 18} fill="var(--paper-elevated)" stroke="var(--rule)" />
      {swatches.map((sw, idx) => {
        const angle = ((sw.hsl.h - 90) * Math.PI) / 180;
        const dist = WHEEL_RADIUS * (0.62 + (sw.hsl.s / 100) * 0.34);
        const x = WHEEL_CX + dist * Math.cos(angle);
        const y = WHEEL_CY + dist * Math.sin(angle);
        return (
          <g key={`${sw.label}-${idx}`}>
            <line x1={WHEEL_CX} y1={WHEEL_CY} x2={x} y2={y} stroke="var(--ink)" strokeOpacity="0.25" strokeWidth="1.2" />
            <circle cx={x} cy={y} r="10" fill={sw.hex} stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        );
      })}
      <circle cx={WHEEL_CX} cy={WHEEL_CY} r="4" fill="var(--ink)" />
    </svg>
  );
}

export default function DesignLab({ onNotify, onOpenFontInBrowser }) {
  const [subTab, setSubTab] = useState('swatch-book');

  // Harmony state
  const [seedHex, setSeedHex] = useState('#B84A27');
  const [seedDraft, setSeedDraft] = useState('#B84A27');
  const [harmonyMode, setHarmonyMode] = useState('golden-angle');

  // Contrast state
  const [fgHex, setFgHex] = useState('#181615');
  const [fgDraft, setFgDraft] = useState('#181615');
  const [bgHex, setBgHex] = useState('#F6F3EC');
  const [bgDraft, setBgDraft] = useState('#F6F3EC');

  // Poster custom colors sent from Swatch Book
  const [posterInitialColors, setPosterInitialColors] = useState(null);

  const swatches = useMemo(() => generateHarmonyPalette(seedHex, harmonyMode), [seedHex, harmonyMode]);
  const weightedSwatches = useMemo(() => {
    if (harmonyMode === 'complementary') return [swatches[0], swatches[1], swatches[3]];
    if (harmonyMode === 'analogous') return [swatches[2], swatches[1], swatches[4]];
    if (harmonyMode === 'monochromatic') return [swatches[0], swatches[2], swatches[4]];
    return [swatches[0], swatches[1], swatches[2]];
  }, [harmonyMode, swatches]);
  const contrastRatio = useMemo(() => getContrastRatio(fgHex, bgHex), [fgHex, bgHex]);
  const wcag = useMemo(() => evaluateWcag(contrastRatio), [contrastRatio]);

  const applySeed = useCallback((hex) => {
    const norm = normalizeHex(hex);
    setSeedHex(norm);
    setSeedDraft(norm);
  }, []);

  const applyFg = useCallback((hex) => {
    const norm = normalizeHex(hex);
    setFgHex(norm);
    setFgDraft(norm);
  }, []);

  const applyBg = useCallback((hex) => {
    const norm = normalizeHex(hex);
    setBgHex(norm);
    setBgDraft(norm);
  }, []);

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
    const h = Math.floor(Math.random() * 360);
    const s = 55 + Math.floor(Math.random() * 30);
    const l = 38 + Math.floor(Math.random() * 20);
    applySeed(hslToHex({ h, s, l }));
  }, [applySeed]);

  const handleSwapColors = useCallback(() => {
    applyFg(bgHex);
    applyBg(fgHex);
  }, [applyBg, applyFg, bgHex, fgHex]);

  const handleAutoFix = useCallback(
    (target) => {
      const fixed = suggestAccessibleForeground(fgHex, bgHex, target);
      applyFg(fixed);
      onNotify(`Adjusted ink to ${fixed} to meet ${target}:1 contrast.`);
    },
    [applyFg, bgHex, fgHex, onNotify],
  );

  const handleSendToContrast = useCallback(() => {
    if (swatches.length < 2) return;
    applyBg(swatches[0].hex);
    applyFg(getReadableInk(swatches[0].hex, true));
    setSubTab('contrast');
    onNotify('Loaded primary swatch into Contrast Checker.');
  }, [applyBg, applyFg, onNotify, swatches]);

  const handleTabKeyDown = useCallback((e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + delta + DESIGN_TABS.length) % DESIGN_TABS.length;
    setSubTab(DESIGN_TABS[nextIdx].id);
  }, []);

  const seedHsl = useMemo(() => hexToHsl(seedHex), [seedHex]);

  return (
    <section aria-label="Color Correlation, Contrast and Font Style Design Lab">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>04 · COLOR, CONTRAST &amp; TYPE</span>
          </div>
          <h1 className="plate-title">Design Lab</h1>
        </div>
        <p className="plate-desc">
          Build correlated color systems using the <strong>137.5° Golden Angle</strong>, validate
          WCAG AA/AAA text contrast with instant auto-fix, and audition open-source font pairings.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="lab-tabs" role="tablist" aria-label="Color Lab modules">
        {DESIGN_TABS.map((tab, idx) => (
          <button
            key={tab.id}
            id={`design-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            aria-controls={`design-panel-${tab.id}`}
            tabIndex={subTab === tab.id ? 0 : -1}
            className={`chip ${subTab === tab.id ? 'is-active' : ''}`}
            onClick={() => setSubTab(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── 0. OPEN PRINT SWATCH BOOK ────────────────────────────────────── */}
      {subTab === 'swatch-book' && (
        <div role="tabpanel" id="design-panel-swatch-book" aria-labelledby="design-tab-swatch-book">
        <SwatchBookTab
          onNotify={onNotify}
          onSendToContrast={(bg, fg) => {
            applyBg(bg);
            applyFg(fg);
            setSubTab('contrast');
            onNotify(`Loaded ${bg} & ${fg} into Contrast Checker.`);
          }}
          onSendToPoster={(sw) => {
            setPosterInitialColors({ bg: sw.hex, ink: getReadableInk(sw.hex, true), accent: sw.pairWith });
            setSubTab('fonts');
            onNotify(`Loaded ${sw.name} (${sw.hex}) into Pairings & Poster.`);
          }}
        />
        </div>
      )}

      {/* ── 1. COLOR HARMONY / CORRELATION ───────────────────────────────── */}
      {subTab === 'harmony' && (
        <div role="tabpanel" id="design-panel-harmony" aria-labelledby="design-tab-harmony" className="workbench-grid">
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
                    value={seedHex}
                    onChange={(e) => applySeed(e.target.value)}
                    aria-label="Pick seed color"
                  />
                  <input
                    className={`input ${!isValidHex(seedDraft) ? 'input--invalid' : ''}`}
                    value={seedDraft}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSeedDraft(val);
                      if (isValidHex(val)) setSeedHex(normalizeHex(val));
                    }}
                    onBlur={() => setSeedDraft(seedHex)}
                    style={{ fontFamily: 'var(--font-mono)' }}
                    aria-label="Seed color hex code"
                    aria-invalid={!isValidHex(seedDraft)}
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
                        onClick={() => applySeed(p)}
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
                      background: weightedSwatches[0]?.hex,
                      color: getReadableInk(weightedSwatches[0]?.hex || '#FFFFFF', true),
                    }}
                  >
                    61.8% Dominant
                  </div>
                  <div
                    style={{
                      width: '23.6%',
                      background: weightedSwatches[1]?.hex,
                      color: getReadableInk(weightedSwatches[1]?.hex || '#FFFFFF', true),
                    }}
                  >
                    23.6%
                  </div>
                  <div
                    style={{
                      width: '14.6%',
                      background: weightedSwatches[2]?.hex,
                      color: getReadableInk(weightedSwatches[2]?.hex || '#FFFFFF', true),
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
        <div role="tabpanel" id="design-panel-contrast" aria-labelledby="design-tab-contrast" className="workbench-grid">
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
                      value={fgHex}
                      onChange={(e) => applyFg(e.target.value)}
                      aria-label="Pick foreground color"
                    />
                    <input
                      className={`input ${!isValidHex(fgDraft) ? 'input--invalid' : ''}`}
                      value={fgDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFgDraft(val);
                        if (isValidHex(val)) setFgHex(normalizeHex(val));
                      }}
                      onBlur={() => setFgDraft(fgHex)}
                      aria-label="Foreground hex code"
                      aria-invalid={!isValidHex(fgDraft)}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>

                <div className="field">
                  <span className="field__label">Surface / Background</span>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={bgHex}
                      onChange={(e) => applyBg(e.target.value)}
                      aria-label="Pick background color"
                    />
                    <input
                      className={`input ${!isValidHex(bgDraft) ? 'input--invalid' : ''}`}
                      value={bgDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBgDraft(val);
                        if (isValidHex(val)) setBgHex(normalizeHex(val));
                      }}
                      onBlur={() => setBgDraft(bgHex)}
                      aria-label="Background hex code"
                      aria-invalid={!isValidHex(bgDraft)}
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

      {/* ── 3. FONT PAIRING & POSTER MATCHER ─────────────────────────────── */}
      {subTab === 'fonts' && (
        <div role="tabpanel" id="design-panel-fonts" aria-labelledby="design-tab-fonts">
        <FontPairingPosterTab
          key={posterInitialColors ? `${posterInitialColors.bg}-${posterInitialColors.accent}` : 'default'}
          onNotify={onNotify}
          initialCustomColors={posterInitialColors}
          onOpenFontInBrowser={onOpenFontInBrowser}
        />
        </div>
      )}
    </section>
  );
}
