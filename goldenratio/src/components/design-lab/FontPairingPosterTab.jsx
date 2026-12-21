import { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Copy,
  Palette,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';
import { FONT_PAIRINGS, PAIRING_STYLES } from '../../constants/fontPairings';
import { OPEN_SWATCH_BOOK } from '../../constants/swatchBook';
import {
  evaluateWcag,
  getContrastRatio,
  getReadableInk,
  normalizeHex,
  suggestAccessibleForeground,
} from '../../utils/colorMath';

const LAYOUT_PRESETS = [
  { id: 'poster', label: 'Poster 4:5', aspectRatio: '4 / 5' },
  { id: 'square', label: 'Square 1:1', aspectRatio: '1 / 1' },
  { id: 'landscape', label: 'Wide 16:9', aspectRatio: '16 / 9' },
];

const QUICK_PALETTES = [
  { name: 'Archival Vellum', bg: '#F6F3EC', ink: '#181615', accent: '#B84A27' },
  { name: 'Acid Glitch', bg: '#0B0E14', ink: '#C9FF2E', accent: '#FF2E93' },
  { name: 'Liquid Dream', bg: '#2B1142', ink: '#FFE8A3', accent: '#FF4FD8' },
  { name: 'Gen Z Volt', bg: '#F4FF52', ink: '#141414', accent: '#4B32FF' },
  { name: 'Thermal Pop', bg: '#FF5C00', ink: '#121010', accent: '#FFF4CC' },
  { name: 'Klein Swiss', bg: '#002FA7', ink: '#FFFFFF', accent: '#FEE440' },
  { name: 'Forest Brass', bg: '#143632', ink: '#F6F3EC', accent: '#E9C46A' },
  { name: 'Cloud Candy', bg: '#E6D9FF', ink: '#1D1135', accent: '#FF3D81' },
];

export default function FontPairingPosterTab({
  onNotify,
  initialCustomColors,
  onOpenFontInBrowser,
}) {
  const [styleFilter, setStyleFilter] = useState('All');
  const [layoutId, setLayoutId] = useState('poster');
  const [showCustomize, setShowCustomize] = useState(false);

  // Live preview text shown inside every pairing poster card
  const [headline, setHeadline] = useState('DREAM IN MOTION');
  const [subtitle, setSubtitle] = useState('See how well fonts balance together');
  const [bodyCopy, setBodyCopy] = useState(
    'Compare display presence, body readability, contrast ratio, and pairing harmony side by side before exporting your lettering in Fonts.',
  );
  const [badgeText, setBadgeText] = useState('VOL. 04 · 2026');

  // Extra style controls (tucked cleanly inside Customize)
  const [trackingEm, setTrackingEm] = useState(-0.02);
  const [lineHeightVal, setLineHeightVal] = useState(1.52);
  const [uppercaseTitle, setUppercaseTitle] = useState(false);
  const [italicTitle, setItalicTitle] = useState(false);

  // Color controls
  const [useSignatureColors, setUseSignatureColors] = useState(!initialCustomColors);
  const [customBg, setCustomBg] = useState(initialCustomColors?.bg || '#F6F3EC');
  const [customInk, setCustomInk] = useState(initialCustomColors?.ink || '#181615');
  const [customAccent, setCustomAccent] = useState(initialCustomColors?.accent || '#B84A27');
  const [swatchTarget, setSwatchTarget] = useState('bg');
  const [swatchQuery, setSwatchQuery] = useState('');
  const [showSwatchPicker, setShowSwatchPicker] = useState(false);

  const filteredPairings = useMemo(() => {
    const base =
      styleFilter === 'All'
        ? FONT_PAIRINGS
        : FONT_PAIRINGS.filter((p) => p.style === styleFilter);
    return [...base].sort((a, b) => b.matchScore - a.matchScore);
  }, [styleFilter]);

  const pickerSwatches = useMemo(() => {
    const q = swatchQuery.trim().toLowerCase();
    const list = !q
      ? OPEN_SWATCH_BOOK
      : OPEN_SWATCH_BOOK.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.family.toLowerCase().includes(q) ||
            s.hex.toLowerCase().includes(q),
        );
    return list.slice(0, 48);
  }, [swatchQuery]);

  const getPaletteForPair = useCallback(
    (pair) => {
      if (!useSignatureColors) {
        return {
          bg: normalizeHex(customBg),
          ink: normalizeHex(customInk),
          accent: normalizeHex(customAccent),
        };
      }
      return pair.defaultPalette;
    },
    [customAccent, customBg, customInk, useSignatureColors],
  );

  const handleApplyQuickPalette = useCallback(
    (pal) => {
      setUseSignatureColors(false);
      setCustomBg(pal.bg);
      setCustomInk(pal.ink);
      setCustomAccent(pal.accent);
      onNotify(`Applied palette: ${pal.name}`);
    },
    [onNotify],
  );

  const handleShuffleColors = useCallback(() => {
    const bgSw = OPEN_SWATCH_BOOK[Math.floor(Math.random() * OPEN_SWATCH_BOOK.length)];
    const rawAccent = OPEN_SWATCH_BOOK[Math.floor(Math.random() * OPEN_SWATCH_BOOK.length)];
    const accessibleAccent = suggestAccessibleForeground(rawAccent.hex, bgSw.hex, 3.0);
    setUseSignatureColors(false);
    setCustomBg(bgSw.hex);
    setCustomInk(getReadableInk(bgSw.hex, true));
    setCustomAccent(accessibleAccent);
    onNotify(`Shuffled: ${bgSw.name} + ${rawAccent.name}`);
  }, [onNotify]);

  const handleCopyNames = useCallback(
    async (pair) => {
      const text = `Display: ${pair.displayName} (${pair.displayWeight}) | Body: ${pair.bodyName} | Mono: ${pair.monoName} | Match: ${pair.matchScore}% | Ratio: ${pair.recommendedRatio}`;
      try {
        await navigator.clipboard.writeText(text);
        onNotify(`Copied font names for ${pair.name}`);
      } catch {
        onNotify(`${pair.displayName} + ${pair.bodyName}`);
      }
    },
    [onNotify],
  );

  const handleCopyCss = useCallback(
    async (pair) => {
      const pal = getPaletteForPair(pair);
      const weightEntries = [
        [pair.displayName, pair.displayWeight || 400],
        [pair.bodyName, 400],
        [pair.monoName, 400],
      ].filter(([name]) => Boolean(name));
      const grouped = new Map();
      weightEntries.forEach(([name, w]) => {
        if (!grouped.has(name)) grouped.set(name, new Set());
        grouped.get(name).add(w);
        if (name === pair.bodyName) grouped.get(name).add(600);
      });
      const fonts = [...grouped.entries()]
        .map(([name, wSet]) => {
          const enc = encodeURIComponent(name).replace(/%20/g, '+');
          const weights = [...wSet].sort((a, b) => a - b);
          const suffix = weights.length === 1 && weights[0] === 400 ? '' : `:wght@${weights.join(';')}`;
          return `family=${enc}${suffix}`;
        })
        .join('&');
      const css = `/* ${pair.name} (${pair.style} · ${pair.matchScore}% Match) — PHI Atelier */
@import url('https://fonts.googleapis.com/css2?${fonts}&display=swap');

:root {
  --font-display: ${pair.displayFamily};
  --font-body: ${pair.bodyFamily};
  --font-mono: ${pair.monoFamily};
  --poster-bg: ${pal.bg};
  --poster-ink: ${pal.ink};
  --poster-accent: ${pal.accent};
  --scale-ratio: ${pair.recommendedRatio};
}`;
      try {
        await navigator.clipboard.writeText(css);
        onNotify(`Copied CSS for ${pair.name}`);
      } catch {
        onNotify(`Ready: ${pair.displayName} + ${pair.bodyName}`);
      }
    },
    [getPaletteForPair, onNotify],
  );

  const handlePickSwatch = (hex) => {
    setUseSignatureColors(false);
    if (swatchTarget === 'bg') setCustomBg(hex);
    else if (swatchTarget === 'ink') setCustomInk(hex);
    else setCustomAccent(hex);
  };

  return (
    <div className="controls-stack">
      {/* ── Clean, Minimal Controls Panel ─────────────────────────────────── */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">Font Pairing Matcher &amp; Poster Preview</span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--sm" onClick={handleShuffleColors}>
              <Shuffle size={12} /> Shuffle Colors
            </button>
            <button
              type="button"
              className={`btn btn--sm ${showCustomize ? 'is-active' : ''}`}
              onClick={() => setShowCustomize((v) => !v)}
            >
              <SlidersHorizontal size={12} /> Customize
            </button>
          </div>
        </div>

        <div className="panel__body controls-stack" style={{ gap: '14px' }}>
          {/* Primary Text Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="field">
              <label className="field__label" htmlFor="poster-headline">
                Headline
              </label>
              <input
                id="poster-headline"
                className="input"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Type your headline..."
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="poster-subtitle">
                Subtitle
              </label>
              <input
                id="poster-subtitle"
                className="input"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short tagline..."
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="poster-body">
                Body Line
              </label>
              <input
                id="poster-body"
                className="input"
                value={bodyCopy}
                onChange={(e) => setBodyCopy(e.target.value)}
                placeholder="Supporting text..."
              />
            </div>
          </div>

          {/* Style Filter Row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="chip-group">
              {PAIRING_STYLES.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`chip ${styleFilter === st ? 'is-active' : ''}`}
                  onClick={() => setStyleFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="seg-toggle" role="group" aria-label="Color mode">
              <button
                type="button"
                className={`seg-toggle__btn ${useSignatureColors ? 'is-active' : ''}`}
                onClick={() => setUseSignatureColors(true)}
              >
                Signature
              </button>
              <button
                type="button"
                className={`seg-toggle__btn ${!useSignatureColors ? 'is-active' : ''}`}
                onClick={() => setUseSignatureColors(false)}
              >
                Custom
              </button>
            </div>
          </div>

          {/* Collapsible Power Controls (Keeps Default View Calm & Clean) */}
          {showCustomize && (
            <div className="drawer-section controls-stack" style={{ gap: '14px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                  gap: '14px',
                  alignItems: 'end',
                }}
              >
                <div className="field">
                  <label className="field__label" htmlFor="poster-badge">
                    Tag Badge
                  </label>
                  <input
                    id="poster-badge"
                    className="input"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                  />
                </div>

                <div className="field">
                  <span className="field__label">
                    <span>Title Tracking</span>
                    <span>{trackingEm.toFixed(3)}em</span>
                  </span>
                  <input
                    type="range"
                    min="-0.06"
                    max="0.12"
                    step="0.005"
                    value={trackingEm}
                    onChange={(e) => setTrackingEm(Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <span className="field__label">
                    <span>Body Line Height</span>
                    <span>{lineHeightVal.toFixed(2)}</span>
                  </span>
                  <input
                    type="range"
                    min="1.15"
                    max="1.9"
                    step="0.05"
                    value={lineHeightVal}
                    onChange={(e) => setLineHeightVal(Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <span className="field__label">Variation</span>
                  <div className="chip-group">
                    <button
                      type="button"
                      className={`chip ${uppercaseTitle ? 'is-active' : ''}`}
                      onClick={() => setUppercaseTitle((v) => !v)}
                    >
                      ALL CAPS
                    </button>
                    <button
                      type="button"
                      className={`chip ${italicTitle ? 'is-active' : ''}`}
                      onClick={() => setItalicTitle((v) => !v)}
                    >
                      Italic
                    </button>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  alignItems: 'center',
                }}
              >
                <div className="chip-group">
                  {LAYOUT_PRESETS.map((lp) => (
                    <button
                      key={lp.id}
                      type="button"
                      className={`chip ${layoutId === lp.id ? 'is-active' : ''}`}
                      onClick={() => setLayoutId(lp.id)}
                    >
                      {lp.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginLeft: 'auto', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                    <input
                      type="color"
                      value={normalizeHex(customBg)}
                      onChange={(e) => {
                        setUseSignatureColors(false);
                        setCustomBg(e.target.value.toUpperCase());
                      }}
                    />
                    <span>BG</span>
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                    <input
                      type="color"
                      value={normalizeHex(customInk)}
                      onChange={(e) => {
                        setUseSignatureColors(false);
                        setCustomInk(e.target.value.toUpperCase());
                      }}
                    />
                    <span>Ink</span>
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
                    <input
                      type="color"
                      value={normalizeHex(customAccent)}
                      onChange={(e) => {
                        setUseSignatureColors(false);
                        setCustomAccent(e.target.value.toUpperCase());
                      }}
                    />
                    <span>Accent</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => {
                      setUseSignatureColors(false);
                      setCustomBg(customInk);
                      setCustomInk(customBg);
                    }}
                  >
                    <ArrowLeftRight size={12} /> Swap
                  </button>
                  <button
                    type="button"
                    className={`btn btn--sm ${showSwatchPicker ? 'btn--primary' : ''}`}
                    onClick={() => setShowSwatchPicker((v) => !v)}
                  >
                    <Palette size={12} /> Color Book
                  </button>
                </div>
              </div>

              <div className="chip-group">
                {QUICK_PALETTES.map((pal) => {
                  const isActivePal =
                    !useSignatureColors &&
                    normalizeHex(customBg) === normalizeHex(pal.bg) &&
                    normalizeHex(customInk) === normalizeHex(pal.ink) &&
                    normalizeHex(customAccent) === normalizeHex(pal.accent);
                  return (
                    <button
                      key={pal.name}
                      type="button"
                      aria-pressed={isActivePal}
                      onClick={() => handleApplyQuickPalette(pal)}
                      title={`Apply ${pal.name}`}
                      className={`palette-dot-btn ${isActivePal ? 'is-active' : ''}`}
                    >
                      <span style={{ background: pal.bg }} />
                      <span style={{ background: pal.ink }} />
                      <span style={{ background: pal.accent }} />
                      <span className="palette-dot-btn__label">{pal.name}</span>
                    </button>
                  );
                })}
              </div>

              {showSwatchPicker && (
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-card)',
                    border: '1px solid var(--rule)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '10px',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <div className="chip-group">
                      <span style={{ fontSize: '12px', fontWeight: 600, marginRight: '4px' }}>Apply to:</span>
                      {[
                        { id: 'bg', label: 'BG' },
                        { id: 'ink', label: 'Ink' },
                        { id: 'accent', label: 'Accent' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`chip ${swatchTarget === t.id ? 'is-active' : ''}`}
                          onClick={() => setSwatchTarget(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <input
                      className="input"
                      style={{ maxWidth: '240px' }}
                      placeholder={`Search ${OPEN_SWATCH_BOOK.length.toLocaleString()} colors...`}
                      value={swatchQuery}
                      onChange={(e) => setSwatchQuery(e.target.value)}
                    />
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(38px, 1fr))',
                      gap: '5px',
                      maxHeight: '150px',
                      overflowY: 'auto',
                    }}
                  >
                    {pickerSwatches.map((sw) => (
                      <button
                        key={sw.code}
                        type="button"
                        title={`${sw.code} · ${sw.name} (${sw.hex})`}
                        onClick={() => handlePickSwatch(sw.hex)}
                        style={{
                          height: '28px',
                          borderRadius: '3px',
                          background: sw.hex,
                          border: '1px solid rgba(0,0,0,0.16)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Results Bar ───────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11.5px',
          color: 'var(--ink-muted)',
        }}
      >
        <span>
          Showing {filteredPairings.length} matched font pairings · sorted by match score
        </span>
        <span>Want transparent PNG text? Click <strong>Export PNG →</strong> on any font.</span>
      </div>

      {/* ── Live Poster Pairing Grid (NO Downloads — Match Info + Font Names!) ── */}
      <div className="pairing-grid">
        {filteredPairings.map((pair) => {
          const pal = getPaletteForPair(pair);
          const badgeInk = getReadableInk(pal.accent, true);
          const contrast = getContrastRatio(pal.ink, pal.bg);
          const wcag = evaluateWcag(contrast);
          const liveContrastScore = Math.min(100, Math.round((contrast / 12) * 100));
          const liveMetrics = pair.matchMetrics
            ? { ...pair.matchMetrics, contrast: liveContrastScore }
            : null;
          const liveMatchScore = liveMetrics
            ? Math.round(
                (liveMetrics.contrast +
                  liveMetrics.harmony +
                  liveMetrics.legibility +
                  liveMetrics.trendFit) /
                  4,
              )
            : pair.matchScore;
          const activeLayout = LAYOUT_PRESETS.find((l) => l.id === layoutId) || LAYOUT_PRESETS[0];
          const titleDisplay = uppercaseTitle ? headline.toUpperCase() : headline;

          return (
            <article key={pair.id} className="pairing-card pairing-card--flush">
              {/* Live Poster Preview */}
              <div
                className="pairing-card__stage"
                style={{
                  background: pal.bg,
                  color: pal.ink,
                  borderBottom: `3px solid ${pal.accent}`,
                  aspectRatio: activeLayout.aspectRatio,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        background: pal.accent,
                        color: badgeInk,
                        fontFamily: pair.monoFamily,
                        fontSize: '10px',
                        fontWeight: 600,
                        letterSpacing: '0.08em',
                        padding: '3px 8px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {badgeText || pair.style}
                    </span>

                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        fontWeight: 600,
                        padding: '3px 7px',
                        borderRadius: '3px',
                        background: `${pal.ink}14`,
                        color: pal.ink,
                      }}
                    >
                      {wcag.grade} · {contrast.toFixed(1)}:1
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily: pair.displayFamily,
                      fontWeight: pair.displayWeight,
                      fontStyle: italicTitle ? 'italic' : 'normal',
                      fontSize: layoutId === 'landscape' ? '1.75rem' : '2.1rem',
                      lineHeight: 1.04,
                      letterSpacing: `${trackingEm}em`,
                      margin: '0 0 8px',
                      wordBreak: 'break-word',
                    }}
                  >
                    {titleDisplay || pair.name}
                  </h3>

                  {subtitle && (
                    <div
                      style={{
                        fontFamily: pair.bodyFamily,
                        fontWeight: 600,
                        fontSize: '13.5px',
                        color: pal.accent,
                        marginBottom: '7px',
                      }}
                    >
                      {subtitle}
                    </div>
                  )}

                  <p
                    style={{
                      fontFamily: pair.bodyFamily,
                      fontSize: '13px',
                      lineHeight: lineHeightVal,
                      opacity: 0.88,
                      margin: 0,
                    }}
                  >
                    {bodyCopy}
                  </p>
                </div>
              </div>

              {/* Font Match Score & Names Breakdown */}
              <div className="pairing-card__meta">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '14.5px' }}>{pair.name}</strong>
                      <span className="match-style-tag">{pair.style}</span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '3px' }}>
                      {pair.whyMatch}
                    </p>
                  </div>

                  <div className="match-score-pill">
                    <strong>{liveMatchScore}%</strong>
                    <span>MATCH</span>
                  </div>
                </div>

                {/* Compact Visual Match Bars */}
                {liveMetrics && (
                  <div className="match-bars">
                    {[
                      ['Contrast', liveMetrics.contrast],
                      ['Harmony', liveMetrics.harmony],
                      ['Legibility', liveMetrics.legibility],
                      ['Style Fit', liveMetrics.trendFit],
                    ].map(([label, val]) => (
                      <div key={label} className="match-bar">
                        <div className="match-bar__head">
                          <span>{label}</span>
                          <span>{val}%</span>
                        </div>
                        <div className="match-bar__track">
                          <div className="match-bar__fill" style={{ width: `${val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exact Font Names Table */}
                <div className="pairing-fonts-list">
                  <div>
                    <span className="pairing-fonts-list__role">DISPLAY</span>
                    <strong>{pair.displayName}</strong>
                    <span className="pairing-fonts-list__wt">wt {pair.displayWeight}</span>
                  </div>
                  <div>
                    <span className="pairing-fonts-list__role">BODY</span>
                    <strong>{pair.bodyName}</strong>
                    <span className="pairing-fonts-list__wt">φ {pair.recommendedRatio}×</span>
                  </div>
                  <div>
                    <span className="pairing-fonts-list__role">MONO</span>
                    <strong>{pair.monoName}</strong>
                    <span className="pairing-fonts-list__wt">metadata</span>
                  </div>
                </div>

                {/* Clean Actions — Names / CSS / Jump to Transparent PNG Fonts */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--rule-subtle)' }}>
                  <button type="button" className="btn btn--sm" onClick={() => handleCopyNames(pair)}>
                    <Copy size={12} /> Copy Names
                  </button>
                  <button type="button" className="btn btn--sm" onClick={() => handleCopyCss(pair)}>
                    <Copy size={12} /> CSS
                  </button>
                  {onOpenFontInBrowser && (
                    <button
                      type="button"
                      className="btn btn--sm btn--primary"
                      style={{ marginLeft: 'auto' }}
                      onClick={() => onOpenFontInBrowser(pair.displayName, pal.ink)}
                    >
                      Try in Fonts <ArrowUpRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
