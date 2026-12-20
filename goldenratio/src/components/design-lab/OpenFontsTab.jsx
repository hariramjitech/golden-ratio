import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  Library,
  Loader2,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CURATED_NOTE_BY_ID,
  DAFONT_CATEGORIES,
  FREE_FONT_LIBRARIES,
  inferDaFontTags,
  OPEN_FONTS,
} from '../../constants/openFonts';

const PAGE_SIZE = 24;

function getGoogleFontsUrl(familyName) {
  return `https://fonts.google.com/specimen/${encodeURIComponent(familyName).replace(/%20/g, '+')}`;
}

function getFallbackCatalog() {
  return OPEN_FONTS.map((f) => ({
    id: f.id,
    family: f.name,
    category: f.category,
    tags: f.tags,
    weights: [400],
    note: f.note,
    url: f.url,
  }));
}

function loadGoogleFontStylesheet(familyName, weight = 400) {
  const safeId = familyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const id = `gf-preview-${safeId}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  const encoded = encodeURIComponent(familyName).replace(/%20/g, '+');
  // Request base weight plus italic/bold if available safely via simple fallback query
  link.href = `https://fonts.googleapis.com/css2?family=${encoded}${weight !== 400 ? `:wght@${weight}` : ''}&display=swap`;
  document.head.appendChild(link);
}

function drawTextLineWithTracking(ctx, text, x, y, trackingPx, align) {
  if (!trackingPx) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * trackingPx;
  let cursorX = x;
  if (align === 'center') cursorX = x - totalW / 2;
  else if (align === 'right') cursorX = x - totalW;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + trackingPx;
  });
}

function measureTrackedWidth(ctx, text, trackingPx) {
  if (!trackingPx) return ctx.measureText(text).width;
  const chars = Array.from(text);
  const sum = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
  return sum + Math.max(0, chars.length - 1) * trackingPx;
}

export default function OpenFontsTab({
  onNotify,
  activeTrend,
  initialQuery = '',
  initialTextColor = '',
}) {
  const [catalog, setCatalog] = useState(getFallbackCatalog);
  const [catalogSource, setCatalogSource] = useState('loading');

  // Primary Controls (always visible, super clean)
  const [previewText, setPreviewText] = useState(activeTrend?.sampleHeadline || 'DESIGN YOUR VOICE');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState(initialQuery);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Preview appearance
  const [previewSurface, setPreviewSurface] = useState('checker'); // 'checker' | 'light' | 'dark'
  const [textColor, setTextColor] = useState(initialTextColor || '#181615');
  const [transparentExport, setTransparentExport] = useState(true);
  const [exportBgColor, setExportBgColor] = useState('#FFFFFF');

  // Secondary Controls (cleanly collapsed so page stays uncluttered)
  const [showControls, setShowControls] = useState(false);
  const [showLibraries, setShowLibraries] = useState(false);
  const [fontSize, setFontSize] = useState(46);
  const [trackingEm, setTrackingEm] = useState(0);
  const [lineHeightVal, setLineHeightVal] = useState(1.12);
  const [textAlign, setTextAlign] = useState('left');
  const [specUppercase, setSpecUppercase] = useState(false);
  const [specItalic, setSpecItalic] = useState(false);
  const [exportScale, setExportScale] = useState(3); // 2x or 3x crisp PNG
  const [exportingId, setExportingId] = useState(null);

  // Fetch live 1,700+ Fontsource catalog and merge curated DaFont-style tags
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function fetchCatalog() {
      setCatalogSource('loading');
      try {
        const res = await fetch('https://api.fontsource.org/v1/fonts', {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Catalog fetch failed');
        const data = await res.json();
        if (!active || !Array.isArray(data) || data.length === 0) return;

        // Prioritize curated DaFont-style gems first so default view feels rich & unique
        const curatedIndex = new Map(OPEN_FONTS.map((f, idx) => [f.id, idx]));

        const mapped = data.map((item) => {
          const cat = item.category || 'sans-serif';
          const tags = inferDaFontTags(item.family, cat);
          const curatedNote = CURATED_NOTE_BY_ID.get(item.id);
          return {
            id: item.id,
            family: item.family,
            category: cat,
            tags,
            weights: Array.isArray(item.weights) && item.weights.length ? item.weights : [400],
            note:
              curatedNote ||
              `${item.weights?.length || 1} wt · ${(item.subsets || ['latin']).slice(0, 2).join(', ')}`,
            url: getGoogleFontsUrl(item.family),
            rank: curatedIndex.has(item.id) ? curatedIndex.get(item.id) : 10000,
          };
        });

        // Sort curated rare/display fonts first, then alphabetically
        mapped.sort((a, b) => a.rank - b.rank || a.family.localeCompare(b.family));
        setCatalog(mapped);
        setCatalogSource('live');
      } catch {
        if (active) {
          setCatalogSource('fallback');
        }
      }
    }

    fetchCatalog();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((f) => {
      const matchCat =
        category === 'all'
          ? true
          : category.startsWith('tag:')
            ? f.tags?.includes(category.slice(4))
            : f.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        f.family.toLowerCase().includes(q) ||
        (f.note && f.note.toLowerCase().includes(q)) ||
        f.category.toLowerCase().includes(q) ||
        (f.tags && f.tags.some((t) => t.includes(q)))
      );
    });
  }, [catalog, category, query]);

  const visibleFonts = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  // Dynamically load stylesheets only for visible fonts
  useEffect(() => {
    visibleFonts.forEach((f) => loadGoogleFontStylesheet(f.family));
  }, [visibleFonts]);

  const handleCopyCss = useCallback(
    async (font) => {
      const slug = encodeURIComponent(font.family).replace(/%20/g, '+');
      const fallback =
        font.category === 'monospace' ? 'monospace' : font.category === 'serif' ? 'serif' : 'sans-serif';
      const snippet = `@import url('https://fonts.googleapis.com/css2?family=${slug}&display=swap');\nfont-family: '${font.family}', ${fallback};`;
      try {
        await navigator.clipboard.writeText(snippet);
        onNotify(`Copied CSS for ${font.family}`);
      } catch {
        onNotify(`font-family: '${font.family}'`);
      }
    },
    [onNotify],
  );

  /**
   * Studio-grade Transparent PNG text exporter.
   * Zero background fill, zero borders, zero watermark text — tightly cropped crisp lettering
   * ready to drop straight into Canva, Photoshop, Figma, or any poster design.
   */
  const handleExportTransparentPng = useCallback(
    async (font) => {
      setExportingId(font.id);
      try {
        loadGoogleFontStylesheet(font.family);
        const fallback =
          font.category === 'monospace'
            ? 'monospace'
            : font.category === 'serif'
              ? 'serif'
              : 'sans-serif';
        const fontStack = `'${font.family}', ${fallback}`;
        const rawText = (previewText || '').trim() || font.family;
        const formatted = specUppercase ? rawText.toUpperCase() : rawText;
        const lines = formatted.split(/\r?\n/).map((l) => l.trimEnd());
        const renderSize = Math.max(64, Math.round(fontSize * exportScale));
        const stylePrefix = specItalic ? 'italic ' : '';
        const trackingPx = renderSize * trackingEm;
        const lineStep = renderSize * lineHeightVal;

        // Explicitly wait for the exact font face to be loaded before measuring/drawing
        if (document.fonts && document.fonts.load) {
          try {
            await document.fonts.load(`${stylePrefix}400 ${renderSize}px "${font.family}"`);
            await document.fonts.ready;
          } catch {
            // proceed safely with loaded face
          }
        }

        // Measure tight text bounds
        const probe = document.createElement('canvas').getContext('2d');
        probe.font = `${stylePrefix}400 ${renderSize}px ${fontStack}`;

        let maxLineW = 100;
        let topPadExtra = Math.round(renderSize * 0.25);
        let bottomPadExtra = Math.round(renderSize * 0.25);

        lines.forEach((line, idx) => {
          const safeLine = line || ' ';
          const w = measureTrackedWidth(probe, safeLine, trackingPx);
          if (w > maxLineW) maxLineW = w;
          const m = probe.measureText(safeLine);
          if (idx === 0 && typeof m.actualBoundingBoxAscent === 'number') {
            topPadExtra = Math.max(topPadExtra, Math.ceil(m.actualBoundingBoxAscent * 0.22));
          }
          if (idx === lines.length - 1 && typeof m.actualBoundingBoxDescent === 'number') {
            bottomPadExtra = Math.max(bottomPadExtra, Math.ceil(m.actualBoundingBoxDescent * 1.18));
          }
        });

        const padX = Math.round(renderSize * 0.32);
        const padTop = Math.round(renderSize * 0.24) + topPadExtra;
        const padBottom = Math.round(renderSize * 0.2) + bottomPadExtra;

        const canvasW = Math.min(4096, Math.max(180, Math.ceil(maxLineW + padX * 2)));
        const canvasH = Math.min(
          4096,
          Math.max(120, Math.ceil(padTop + renderSize + (lines.length - 1) * lineStep + padBottom)),
        );

        const canvas = document.createElement('canvas');
        canvas.width = canvasW;
        canvas.height = canvasH;
        const ctx = canvas.getContext('2d');

        if (transparentExport) {
          ctx.clearRect(0, 0, canvasW, canvasH);
        } else {
          ctx.fillStyle = exportBgColor;
          ctx.fillRect(0, 0, canvasW, canvasH);
        }

        ctx.fillStyle = textColor;
        ctx.font = `${stylePrefix}400 ${renderSize}px ${fontStack}`;
        ctx.textBaseline = 'alphabetic';

        const startX =
          textAlign === 'center' ? canvasW / 2 : textAlign === 'right' ? canvasW - padX : padX;
        const firstBaselineY = padTop + Math.round(renderSize * 0.82);

        lines.forEach((line, idx) => {
          drawTextLineWithTracking(
            ctx,
            line,
            startX,
            firstBaselineY + idx * lineStep,
            trackingPx,
            textAlign,
          );
        });

        const link = document.createElement('a');
        const suffix = transparentExport ? 'no-bg' : 'solid';
        link.download = `${font.id}-${suffix}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

        onNotify(
          transparentExport
            ? `Saved transparent PNG (${font.family}) — ready for your poster!`
            : `Saved PNG (${font.family})!`,
        );
      } finally {
        setExportingId(null);
      }
    },
    [
      exportBgColor,
      exportScale,
      fontSize,
      lineHeightVal,
      onNotify,
      previewText,
      specItalic,
      specUppercase,
      textAlign,
      textColor,
      trackingEm,
      transparentExport,
    ],
  );

  const previewClass =
    previewSurface === 'checker'
      ? 'specimen-preview--checker'
      : previewSurface === 'dark'
        ? 'specimen-preview--dark'
        : 'specimen-preview--light';

  const countByTag = useMemo(() => {
    const map = {};
    catalog.forEach((f) => {
      (f.tags || []).forEach((t) => {
        map[t] = (map[t] || 0) + 1;
      });
    });
    return map;
  }, [catalog]);

  return (
    <div className="controls-stack">
      {/* ── Clean Main Toolbar ────────────────────────────────────────────── */}
      <div className="panel">
        <div className="panel__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="panel__title">Font Browser &amp; Transparent PNG Maker</span>
            <span className="badge badge--pass">
              {catalogSource === 'loading' && (
                <>
                  <Loader2 size={11} /> Loading 1,700+…
                </>
              )}
              {catalogSource === 'live' && `${catalog.length.toLocaleString()} fonts`}
              {catalogSource === 'fallback' && `${catalog.length} curated fonts`}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn--sm ${showLibraries ? 'is-active' : ''}`}
              onClick={() => setShowLibraries((v) => !v)}
            >
              <Library size={12} /> More Sites
            </button>
            <button
              type="button"
              className={`btn btn--sm ${showControls ? 'is-active' : ''}`}
              onClick={() => setShowControls((v) => !v)}
            >
              <SlidersHorizontal size={12} /> Controls
            </button>
          </div>
        </div>

        <div className="panel__body controls-stack" style={{ gap: '14px' }}>
          {/* Row 1: Your Text + Search + Text Color + Preview Surface */}
          <div className="font-toolbar-v2">
            <div className="field">
              <label className="field__label" htmlFor="dafont-preview-input">
                Your Text (Enter for multi-line PNG)
              </label>
              <textarea
                id="dafont-preview-input"
                className="textarea"
                rows={1}
                style={{ fontSize: '15px', minHeight: '40px', padding: '8px 12px', resize: 'vertical' }}
                placeholder="Type your headline, brand name, or poster line..."
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="font-search-input">
                Search Fonts
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="font-search-input"
                  className="input"
                  style={{ paddingLeft: '32px', height: '40px' }}
                  placeholder="Gothic, tall, script, pixel..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                />
              </div>
            </div>

            <div className="field">
              <span className="field__label">PNG Text Color</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '40px' }}>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value.toUpperCase())}
                  aria-label="Text color"
                />
                <div className="seg-toggle" role="group" aria-label="Preview background">
                  <button
                    type="button"
                    className={`seg-toggle__btn ${previewSurface === 'checker' ? 'is-active' : ''}`}
                    onClick={() => setPreviewSurface('checker')}
                    title="Checkerboard shows transparent no-BG export"
                  >
                    No BG
                  </button>
                  <button
                    type="button"
                    className={`seg-toggle__btn ${previewSurface === 'light' ? 'is-active' : ''}`}
                    onClick={() => setPreviewSurface('light')}
                    title="Light preview"
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    className={`seg-toggle__btn ${previewSurface === 'dark' ? 'is-active' : ''}`}
                    onClick={() => {
                      setPreviewSurface('dark');
                      if (textColor === '#181615') setTextColor('#F6F3EC');
                    }}
                    title="Dark preview"
                  >
                    Dark
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: DaFont-Style Categories */}
          <div className="chip-group">
            {activeTrend && (
              <button
                type="button"
                className={`chip ${category === `tag:${activeTrend.fontCategory}` ? 'is-active' : ''}`}
                onClick={() => {
                  setCategory(`tag:${activeTrend.fontCategory}`);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                ★ Trend Style
              </button>
            )}
            {DAFONT_CATEGORIES.map((cat) => {
              const count = cat.id.startsWith('tag:') ? countByTag[cat.id.slice(4)] : null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`chip ${category === cat.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setCategory(cat.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {cat.label}
                  {count ? <span className="chip__count">{count}</span> : null}
                </button>
              );
            })}
          </div>

          {/* Collapsible Power Controls (Size, Spacing, Case, Quality, BG mode) */}
          {showControls && (
            <div className="drawer-section controls-stack" style={{ gap: '14px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: '14px',
                  alignItems: 'end',
                }}
              >
                <div className="field">
                  <span className="field__label">
                    <span>Preview Size</span>
                    <span>{fontSize} px</span>
                  </span>
                  <input
                    type="range"
                    min="22"
                    max="92"
                    step="2"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <span className="field__label">
                    <span>Letter Spacing</span>
                    <span>{trackingEm.toFixed(3)}em</span>
                  </span>
                  <input
                    type="range"
                    min="-0.06"
                    max="0.2"
                    step="0.005"
                    value={trackingEm}
                    onChange={(e) => setTrackingEm(Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <span className="field__label">
                    <span>Line Height</span>
                    <span>{lineHeightVal.toFixed(2)}</span>
                  </span>
                  <input
                    type="range"
                    min="0.85"
                    max="1.8"
                    step="0.05"
                    value={lineHeightVal}
                    onChange={(e) => setLineHeightVal(Number(e.target.value))}
                  />
                </div>

                <div className="field">
                  <span className="field__label">Style &amp; Align</span>
                  <div className="chip-group">
                    <button
                      type="button"
                      className={`chip ${specUppercase ? 'is-active' : ''}`}
                      onClick={() => setSpecUppercase((v) => !v)}
                    >
                      AA
                    </button>
                    <button
                      type="button"
                      className={`chip ${specItalic ? 'is-active' : ''}`}
                      onClick={() => setSpecItalic((v) => !v)}
                    >
                      <em>I</em>
                    </button>
                    {['left', 'center', 'right'].map((al) => (
                      <button
                        key={al}
                        type="button"
                        className={`chip ${textAlign === al ? 'is-active' : ''}`}
                        onClick={() => setTextAlign(al)}
                        style={{ textTransform: 'capitalize' }}
                      >
                        {al[0].toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '14px',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span className="field__label" style={{ margin: 0 }}>PNG Export:</span>
                  <div className="seg-toggle">
                    <button
                      type="button"
                      className={`seg-toggle__btn ${transparentExport ? 'is-active' : ''}`}
                      onClick={() => setTransparentExport(true)}
                    >
                      Transparent (No BG)
                    </button>
                    <button
                      type="button"
                      className={`seg-toggle__btn ${!transparentExport ? 'is-active' : ''}`}
                      onClick={() => setTransparentExport(false)}
                    >
                      Solid BG
                    </button>
                  </div>
                  {!transparentExport && (
                    <input
                      type="color"
                      value={exportBgColor}
                      onChange={(e) => setExportBgColor(e.target.value.toUpperCase())}
                      aria-label="Export solid background color"
                    />
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="field__label" style={{ margin: 0 }}>Sharpness:</span>
                  {[2, 3].map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      className={`chip ${exportScale === sc ? 'is-active' : ''}`}
                      onClick={() => setExportScale(sc)}
                    >
                      {sc}× HD
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Collapsible External Free Font Libraries */}
          {showLibraries && (
            <div className="drawer-section">
              <div className="font-lib-grid">
                {FREE_FONT_LIBRARIES.map((lib) => (
                  <a
                    key={lib.name}
                    href={lib.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-lib-card"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '13px' }}>{lib.name}</strong>
                      <ExternalLink size={12} color="var(--ink-muted)" />
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px', color: 'var(--accent)' }}>
                      {lib.count}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>{lib.note}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Results Count ─────────────────────────────────────────────────── */}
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
          Showing {visibleFonts.length} of {filtered.length.toLocaleString()} fonts
        </span>
        <span>
          <strong>PNG (No BG)</strong> downloads pure tightly-cropped transparent lettering for Canva / Figma / Photoshop
        </span>
      </div>

      {/* ── Live Specimen List ────────────────────────────────────────────── */}
      <div className="specimen-list">
        {visibleFonts.map((font) => {
          const fallback =
            font.category === 'monospace'
              ? 'monospace'
              : font.category === 'serif'
                ? 'serif'
                : 'sans-serif';
          const isExporting = exportingId === font.id;

          return (
            <article key={font.id} className="specimen-row">
              <div className="specimen-row__top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '15px' }}>{font.family}</strong>
                  {(font.tags?.slice(0, 2) || [font.category]).map((tag) => (
                    <span key={tag} className="match-style-tag" style={{ textTransform: 'capitalize' }}>
                      {tag}
                    </span>
                  ))}
                  <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{font.note}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => handleCopyCss(font)}
                  >
                    <Copy size={12} /> CSS
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    disabled={isExporting}
                    onClick={() => handleExportTransparentPng(font)}
                    title={
                      transparentExport
                        ? 'Download tightly-cropped transparent PNG (no background)'
                        : 'Download PNG with solid background'
                    }
                  >
                    {isExporting ? <Loader2 size={13} /> : <Download size={13} />}
                    {transparentExport ? 'PNG (No BG)' : 'Save PNG'}
                  </button>
                  <a
                    href={font.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--sm btn--icon"
                    title={`Open ${font.family} on Google Fonts`}
                    aria-label={`Open ${font.family} on Google Fonts`}
                  >
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>

              <div
                className={`specimen-row__preview ${previewClass}`}
                style={{
                  fontFamily: `'${font.family}', ${fallback}`,
                  fontSize: `${fontSize}px`,
                  lineHeight: lineHeightVal,
                  letterSpacing: `${trackingEm}em`,
                  fontStyle: specItalic ? 'italic' : 'normal',
                  textAlign,
                  color: textColor,
                  textTransform: specUppercase ? 'uppercase' : 'none',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {previewText || 'DESIGN YOUR VOICE'}
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination */}
      {visibleCount < filtered.length && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            Load {PAGE_SIZE} more fonts ({(filtered.length - visibleCount).toLocaleString()} remaining)
          </button>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="panel">
          <div className="panel__body" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
            No fonts matched &ldquo;{query}&rdquo;. Try switching category to <strong>All</strong> or searching a broader word.
          </div>
        </div>
      )}
    </div>
  );
}
