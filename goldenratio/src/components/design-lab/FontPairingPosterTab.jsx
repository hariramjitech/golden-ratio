import { useCallback, useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, Download, Palette, Shuffle } from 'lucide-react';
import { FONT_PAIRINGS, PAIRING_STYLES } from '../../constants/fontPairings';
import { OPEN_SWATCH_BOOK } from '../../constants/swatchBook';
import { getReadableInk, normalizeHex } from '../../utils/colorMath';

const LAYOUT_PRESETS = [
  { id: 'poster', label: 'Poster 4:5', w: 1080, h: 1350 },
  { id: 'square', label: 'Square 1:1', w: 1080, h: 1080 },
  { id: 'landscape', label: 'Wide 16:9', w: 1280, h: 720 },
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

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export default function FontPairingPosterTab({ onNotify, initialCustomColors }) {
  const [styleFilter, setStyleFilter] = useState('All');
  const [layoutId, setLayoutId] = useState('poster');

  // Combined data shown inside every pairing poster card
  const [headline, setHeadline] = useState('DREAM IN MOTION');
  const [subtitle, setSubtitle] = useState('Surreal typography meets Golden Ratio harmony');
  const [bodyCopy, setBodyCopy] = useState(
    'Combine expressive display voice with effortless body reading. Test every variation with your own words and export high-res posters in any color.',
  );
  const [badgeText, setBadgeText] = useState('VOL. 04 · 2026 · PHI EDITION');

  // Type controls
  const [trackingEm, setTrackingEm] = useState(-0.02);
  const [lineHeightVal, setLineHeightVal] = useState(1.55);
  const [uppercaseTitle, setUppercaseTitle] = useState(false);
  const [italicTitle, setItalicTitle] = useState(false);

  // Color controls
  const [useSignatureColors, setUseSignatureColors] = useState(!initialCustomColors);
  const [customBg, setCustomBg] = useState(initialCustomColors?.bg || '#F6F3EC');
  const [customInk, setCustomInk] = useState(initialCustomColors?.ink || '#181615');
  const [customAccent, setCustomAccent] = useState(initialCustomColors?.accent || '#B84A27');
  const [swatchTarget, setSwatchTarget] = useState('bg'); // 'bg' | 'ink' | 'accent'
  const [swatchQuery, setSwatchQuery] = useState('');
  const [showSwatchPicker, setShowSwatchPicker] = useState(false);

  const activeLayout = useMemo(
    () => LAYOUT_PRESETS.find((l) => l.id === layoutId) || LAYOUT_PRESETS[0],
    [layoutId],
  );

  const filteredPairings = useMemo(() => {
    if (styleFilter === 'All') return FONT_PAIRINGS;
    return FONT_PAIRINGS.filter((p) => p.style === styleFilter);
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

  const handleApplyQuickPalette = useCallback((pal) => {
    setUseSignatureColors(false);
    setCustomBg(pal.bg);
    setCustomInk(pal.ink);
    setCustomAccent(pal.accent);
    onNotify(`Applied palette: ${pal.name}`);
  }, [onNotify]);

  const handleShuffleColors = useCallback(() => {
    const bgSw = OPEN_SWATCH_BOOK[Math.floor(Math.random() * OPEN_SWATCH_BOOK.length)];
    const accentSw = OPEN_SWATCH_BOOK[Math.floor(Math.random() * OPEN_SWATCH_BOOK.length)];
    setUseSignatureColors(false);
    setCustomBg(bgSw.hex);
    setCustomInk(getReadableInk(bgSw.hex));
    setCustomAccent(accentSw.hex);
    onNotify(`Shuffled: ${bgSw.name} + ${accentSw.name}`);
  }, [onNotify]);

  const handleCopyCss = useCallback(
    async (pair) => {
      const pal = getPaletteForPair(pair);
      const fonts = [pair.displayName, pair.bodyName, pair.monoName]
        .filter(Boolean)
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .map((n) => `family=${encodeURIComponent(n).replace(/%20/g, '+')}`)
        .join('&');
      const css = `/* ${pair.name} (${pair.style}) — PHI Atelier */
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
        onNotify(`Copied CSS + colors for ${pair.name}`);
      } catch {
        onNotify(`Ready: ${pair.displayName} + ${pair.bodyName}`);
      }
    },
    [getPaletteForPair, onNotify],
  );

  const handleDownloadPoster = useCallback(
    async (pair) => {
      const pal = getPaletteForPair(pair);
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // continue safely
        }
      }

      const { w, h } = activeLayout;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      const pad = Math.round(Math.min(w, h) * 0.085);
      const innerW = w - pad * 2;

      // Background
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle frame hairline using accent
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = Math.max(3, Math.round(w * 0.004));
      ctx.strokeRect(pad * 0.45, pad * 0.45, w - pad * 0.9, h - pad * 0.9);

      // Top mono badge pill
      const badgeStr = (badgeText.trim() || `${pair.style} · PHI`).toUpperCase();
      const badgeFontSize = Math.round(Math.min(w, h) * 0.022);
      ctx.font = `600 ${badgeFontSize}px ${pair.monoFamily}`;
      const badgeMetrics = ctx.measureText(badgeStr);
      const pillW = Math.min(innerW, badgeMetrics.width + badgeFontSize * 2);
      const pillH = badgeFontSize * 2.1;

      ctx.fillStyle = pal.accent;
      ctx.fillRect(pad, pad, pillW, pillH);

      ctx.fillStyle = getReadableInk(pal.accent);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(badgeStr, pad + badgeFontSize, pad + pillH / 2 + 1);

      // Display headline
      const titleRaw = headline.trim() || pair.name;
      const titleStr = uppercaseTitle ? titleRaw.toUpperCase() : titleRaw;
      const stylePrefix = italicTitle ? 'italic ' : '';
      let titleSize = layoutId === 'landscape' ? 92 : layoutId === 'square' ? 104 : 118;
      ctx.font = `${stylePrefix}${pair.displayWeight} ${titleSize}px ${pair.displayFamily}`;
      let titleLines = wrapText(ctx, titleStr, innerW);
      if (titleLines.length > 4) {
        titleSize = Math.round(titleSize * 0.78);
        ctx.font = `${stylePrefix}${pair.displayWeight} ${titleSize}px ${pair.displayFamily}`;
        titleLines = wrapText(ctx, titleStr, innerW);
      }

      let cursorY = pad + pillH + Math.round(h * 0.075);
      ctx.fillStyle = pal.ink;
      ctx.textBaseline = 'top';
      const titleLeading = titleSize * 1.04;
      for (const line of titleLines.slice(0, 5)) {
        ctx.fillText(line, pad, cursorY);
        cursorY += titleLeading;
      }

      // Accent rule
      cursorY += Math.round(h * 0.025);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(pad, cursorY, Math.round(innerW * 0.24), Math.max(5, Math.round(h * 0.006)));
      cursorY += Math.round(h * 0.042);

      // Subtitle
      if (subtitle.trim()) {
        const subSize = Math.round(Math.min(w, h) * 0.036);
        ctx.font = `600 ${subSize}px ${pair.bodyFamily}`;
        ctx.fillStyle = pal.accent;
        const subLines = wrapText(ctx, subtitle.trim(), innerW);
        for (const line of subLines.slice(0, 2)) {
          ctx.fillText(line, pad, cursorY);
          cursorY += subSize * 1.3;
        }
        cursorY += Math.round(h * 0.02);
      }

      // Body copy
      if (bodyCopy.trim()) {
        const bodySize = Math.round(Math.min(w, h) * 0.027);
        ctx.font = `400 ${bodySize}px ${pair.bodyFamily}`;
        ctx.fillStyle = pal.ink;
        ctx.globalAlpha = 0.86;
        const bodyLines = wrapText(ctx, bodyCopy.trim(), innerW * 0.92);
        for (const line of bodyLines.slice(0, 5)) {
          ctx.fillText(line, pad, cursorY);
          cursorY += bodySize * lineHeightVal;
        }
        ctx.globalAlpha = 1;
      }

      // Bottom footer metadata strip
      const footerY = h - pad;
      ctx.strokeStyle = pal.ink;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad, footerY - 46);
      ctx.lineTo(w - pad, footerY - 46);
      ctx.stroke();
      ctx.globalAlpha = 0.8;

      const metaSize = Math.round(Math.min(w, h) * 0.02);
      ctx.font = `500 ${metaSize}px ${pair.monoFamily}`;
      ctx.fillStyle = pal.ink;
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      ctx.fillText(`${pair.displayName}  +  ${pair.bodyName}`, pad, footerY);
      ctx.textAlign = 'right';
      ctx.fillText(`φ ${pair.recommendedRatio}×  ·  ${pal.bg} / ${pal.accent}`, w - pad, footerY);
      ctx.globalAlpha = 1;

      const link = document.createElement('a');
      link.download = `phi-poster-${pair.id}-${layoutId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(`Downloaded ${activeLayout.label} poster for ${pair.name}!`);
    },
    [
      activeLayout,
      badgeText,
      bodyCopy,
      getPaletteForPair,
      headline,
      italicTitle,
      layoutId,
      lineHeightVal,
      onNotify,
      subtitle,
      uppercaseTitle,
    ],
  );

  const handlePickSwatch = (hex) => {
    setUseSignatureColors(false);
    if (swatchTarget === 'bg') setCustomBg(hex);
    else if (swatchTarget === 'ink') setCustomInk(hex);
    else setCustomAccent(hex);
  };

  return (
    <div className="controls-stack">
      {/* ── Combined Data & Controls Panel ─────────────────────────────────── */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">Poster Data &amp; Font Pairing Studio</span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--sm" onClick={handleShuffleColors}>
              <Shuffle size={12} /> Shuffle Colors
            </button>
            <button
              type="button"
              className={`btn btn--sm ${showSwatchPicker ? 'btn--primary' : ''}`}
              onClick={() => setShowSwatchPicker((v) => !v)}
            >
              <Palette size={12} /> {showSwatchPicker ? 'Hide Color Book' : 'Pick from Color Book'}
            </button>
          </div>
        </div>

        <div className="panel__body controls-stack">
          {/* Row 1: Combined Data Inputs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
            }}
          >
            <div className="field">
              <label className="field__label" htmlFor="poster-headline">
                Headline (Display Font)
              </label>
              <input
                id="poster-headline"
                className="input"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Your poster headline..."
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
                placeholder="Short tagline or subtitle..."
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="poster-badge">
                Tag / Date Badge (Mono)
              </label>
              <input
                id="poster-badge"
                className="input"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="VOL. 04 · 2026"
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="poster-body">
              Body Copy (Body Font)
            </label>
            <input
              id="poster-body"
              className="input"
              value={bodyCopy}
              onChange={(e) => setBodyCopy(e.target.value)}
              placeholder="Paragraph text combined with your display font..."
            />
          </div>

          {/* Row 2: Style Filter + Variation Controls */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '14px',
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
          </div>

          {/* Row 3: Tracking, Line Height, Case toggles, Color Mode */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '14px',
              alignItems: 'end',
            }}
          >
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
              <span className="field__label">Title Variation</span>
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

            <div className="field">
              <span className="field__label">Color Mode</span>
              <div className="chip-group">
                <button
                  type="button"
                  className={`chip ${useSignatureColors ? 'is-active' : ''}`}
                  onClick={() => setUseSignatureColors(true)}
                >
                  Signature
                </button>
                <button
                  type="button"
                  className={`chip ${!useSignatureColors ? 'is-active' : ''}`}
                  onClick={() => setUseSignatureColors(false)}
                >
                  Custom Colors
                </button>
              </div>
            </div>
          </div>

          {/* Row 4: Custom Color Controls */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              paddingTop: '8px',
              borderTop: '1px solid var(--rule-subtle)',
            }}
          >
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
              <input
                type="color"
                value={normalizeHex(customBg)}
                onChange={(e) => {
                  setUseSignatureColors(false);
                  setCustomBg(e.target.value.toUpperCase());
                }}
                aria-label="Poster background color"
              />
              <span>BG</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
              <input
                type="color"
                value={normalizeHex(customInk)}
                onChange={(e) => {
                  setUseSignatureColors(false);
                  setCustomInk(e.target.value.toUpperCase());
                }}
                aria-label="Poster ink color"
              />
              <span>Ink</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
              <input
                type="color"
                value={normalizeHex(customAccent)}
                onChange={(e) => {
                  setUseSignatureColors(false);
                  setCustomAccent(e.target.value.toUpperCase());
                }}
                aria-label="Poster accent color"
              />
              <span>Accent</span>
            </label>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                setUseSignatureColors(false);
                const prev = customBg;
                setCustomBg(customInk);
                setCustomInk(prev);
              }}
              title="Swap background and text color"
            >
              <ArrowLeftRight size={12} /> Swap
            </button>

            <div className="chip-group" style={{ marginLeft: 'auto' }}>
              {QUICK_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => handleApplyQuickPalette(pal)}
                  title={`Apply ${pal.name}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    padding: '3px 6px',
                    borderRadius: '4px',
                    border: '1px solid var(--rule)',
                    background: 'var(--surface-card)',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '10px', height: '14px', background: pal.bg, border: '1px solid rgba(0,0,0,0.12)' }} />
                  <span style={{ width: '10px', height: '14px', background: pal.ink }} />
                  <span style={{ width: '10px', height: '14px', background: pal.accent }} />
                </button>
              ))}
            </div>
          </div>

          {/* Expandable Full Color Book Picker */}
          {showSwatchPicker && (
            <div
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--paper-elevated)',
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
                    { id: 'bg', label: 'Background' },
                    { id: 'ink', label: 'Text Ink' },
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
                  placeholder="Search color book (neon, sage, blue...)"
                  value={swatchQuery}
                  onChange={(e) => setSwatchQuery(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(40px, 1fr))',
                  gap: '6px',
                  maxHeight: '170px',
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
                      height: '32px',
                      borderRadius: '3px',
                      background: sw.hex,
                      border: '1px solid rgba(0,0,0,0.18)',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Results Count ─────────────────────────────────────────────────── */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11.5px',
          color: 'var(--ink-muted)',
        }}
      >
        Showing {filteredPairings.length} curated font pairings · Click <strong>Download PNG</strong> on any card to export your exact variation
      </div>

      {/* ── Live Poster Pairing Grid ──────────────────────────────────────── */}
      <div className="pairing-grid">
        {filteredPairings.map((pair) => {
          const pal = getPaletteForPair(pair);
          const badgeInk = getReadableInk(pal.accent);
          const titleDisplay = uppercaseTitle ? headline.toUpperCase() : headline;

          return (
            <article
              key={pair.id}
              className="pairing-card"
              style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              {/* Live Poster Canvas Preview */}
              <div
                style={{
                  background: pal.bg,
                  color: pal.ink,
                  padding: '22px',
                  borderBottom: `3px solid ${pal.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  minHeight: layoutId === 'landscape' ? '220px' : '270px',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      background: pal.accent,
                      color: badgeInk,
                      fontFamily: pair.monoFamily,
                      fontSize: '10px',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      padding: '4px 8px',
                      textTransform: 'uppercase',
                      marginBottom: '12px',
                    }}
                  >
                    {badgeText || `${pair.style} · ${pair.name}`}
                  </span>

                  <h3
                    style={{
                      fontFamily: pair.displayFamily,
                      fontWeight: pair.displayWeight,
                      fontStyle: italicTitle ? 'italic' : 'normal',
                      fontSize: layoutId === 'landscape' ? '1.75rem' : '2.05rem',
                      lineHeight: 1.05,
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
                        marginBottom: '8px',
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

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '10px',
                    borderTop: `1px solid ${pal.ink}33`,
                    fontFamily: pair.monoFamily,
                    fontSize: '10px',
                    opacity: 0.82,
                  }}
                >
                  <span>
                    {pair.displayName} + {pair.bodyName}
                  </span>
                  <span>φ {pair.recommendedRatio}×</span>
                </div>
              </div>

              {/* Card Action Footer */}
              <div
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--surface-card)',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <strong style={{ fontSize: '13.5px' }}>
                    {pair.name}{' '}
                    <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: '11.5px' }}>
                      · {pair.style}
                    </span>
                  </strong>
                  <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>{pair.mood}</span>
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => handleCopyCss(pair)}
                  >
                    <Copy size={12} /> CSS
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    onClick={() => handleDownloadPoster(pair)}
                  >
                    <Download size={12} /> PNG
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
