import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, Download, ExternalLink, Loader2, Search } from 'lucide-react';
import { OPEN_FONTS } from '../../constants/openFonts';

const PAGE_SIZE = 20;

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'vibe:surreal', label: 'Surreal / Dream' },
  { id: 'vibe:genz', label: 'Gen Z / Y2K' },
  { id: 'serif', label: 'Serif' },
  { id: 'sans-serif', label: 'Sans' },
  { id: 'display', label: 'Display' },
  { id: 'handwriting', label: 'Handwriting' },
  { id: 'monospace', label: 'Mono' },
];

const QUICK_SPECIMEN_COLORS = [
  { name: 'Vellum', bg: '#FCFBF7', fg: '#181615' },
  { name: 'Acid', bg: '#0B0E14', fg: '#C9FF2E' },
  { name: 'Volt', bg: '#F4FF52', fg: '#141414' },
  { name: 'Dream', bg: '#2B1142', fg: '#FFE8A3' },
  { name: 'Hot Pop', bg: '#FF2E63', fg: '#FFFFFF' },
  { name: 'Klein', bg: '#002FA7', fg: '#FEE440' },
  { name: 'Forest', bg: '#143632', fg: '#E9C46A' },
];

const CURATED_VIBE_BY_ID = new Map(
  OPEN_FONTS.filter((f) => f.vibe).map((f) => [f.id, f.vibe]),
);

const TRUSTED_LIBRARIES = [
  { name: 'Google Fonts', count: '1,700+ fonts', url: 'https://fonts.google.com/', note: 'SIL OFL / Apache 2.0' },
  { name: 'Fontsource', count: '1,500+ npm', url: 'https://fontsource.org/', note: 'Self-hostable open source' },
  { name: 'Fontshare', count: '100+ pro', url: 'https://www.fontshare.com/', note: 'Free commercial ITF' },
  { name: 'Open Foundry', count: 'Curated OFL', url: 'https://open-foundry.com/', note: 'Indie open-source gems' },
  { name: 'Velvetyne', count: 'Experimental', url: 'https://velvetyne.fr/', note: 'Libre art & poster type' },
  { name: 'League of Moveable Type', count: 'Classic OFL', url: 'https://www.theleagueofmoveabletype.com/', note: 'Free timeless display' },
];

function normalizeFallbackCategory(cat) {
  const lower = (cat || '').toLowerCase();
  if (lower === 'sans') return 'sans-serif';
  if (lower === 'mono') return 'monospace';
  return lower;
}

function getFallbackCatalog() {
  return OPEN_FONTS.map((f) => ({
    id: f.id,
    family: f.name,
    category: normalizeFallbackCategory(f.category),
    vibe: f.vibe || null,
    weights: f.weights,
    license: f.license,
    note: f.bestFor,
    url: f.url,
  }));
}

function getGoogleFontsUrl(familyName) {
  return `https://fonts.google.com/specimen/${encodeURIComponent(familyName).replace(/%20/g, '+')}`;
}

function loadGoogleFontStylesheet(familyName) {
  const id = `gf-preview-${familyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(familyName).replace(/%20/g, '+')}&display=swap`;
  document.head.appendChild(link);
}

export default function OpenFontsTab({ onNotify }) {
  const [catalog, setCatalog] = useState(getFallbackCatalog);
  const [catalogSource, setCatalogSource] = useState('fallback'); // 'loading' | 'live' | 'fallback'
  const [previewText, setPreviewText] = useState('Proportion shapes perception');
  const [category, setCategory] = useState('all');
  const [fontSize, setFontSize] = useState(40);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [specBg, setSpecBg] = useState('#FCFBF7');
  const [specFg, setSpecFg] = useState('#181615');
  const [specUppercase, setSpecUppercase] = useState(false);

  // Fetch the live 1,500+ open-source Fontsource catalog (MIT / no API key required)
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

        const mapped = data.map((item) => ({
          id: item.id,
          family: item.family,
          category: item.category || 'sans-serif',
          vibe: CURATED_VIBE_BY_ID.get(item.id) || null,
          weights: Array.isArray(item.weights) && item.weights.length ? item.weights : [400],
          license: 'Open Source',
          note: `${item.weights?.length || 1} weights · ${(item.subsets || ['latin']).slice(0, 3).join(', ')}`,
          url: getGoogleFontsUrl(item.family),
        }));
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
          : category.startsWith('vibe:')
            ? f.vibe === category.slice(5)
            : f.category === category;
      const matchQuery =
        !q ||
        f.family.toLowerCase().includes(q) ||
        (f.note && f.note.toLowerCase().includes(q)) ||
        f.category.toLowerCase().includes(q) ||
        (f.vibe && f.vibe.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [catalog, category, query]);

  const visibleFonts = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  // Dynamically load CSS only for the fonts currently visible on screen
  useEffect(() => {
    visibleFonts.forEach((f) => loadGoogleFontStylesheet(f.family));
  }, [visibleFonts]);

  const handleCopyCss = useCallback(
    async (font) => {
      const slug = encodeURIComponent(font.family).replace(/%20/g, '+');
      const snippet = `@import url('https://fonts.googleapis.com/css2?family=${slug}&display=swap');\nfont-family: '${font.family}', ${font.category === 'monospace' ? 'monospace' : font.category === 'serif' ? 'serif' : 'sans-serif'};`;
      try {
        await navigator.clipboard.writeText(snippet);
        onNotify(`Copied CSS @import for ${font.family}`);
      } catch {
        onNotify(`font-family: '${font.family}'`);
      }
    },
    [onNotify],
  );

  const handleSavePreviewPng = useCallback(
    async (font) => {
      loadGoogleFontStylesheet(font.family);
      const rawText = previewText.trim() || font.family;
      const text = specUppercase ? rawText.toUpperCase() : rawText;
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // continue safely
        }
      }

      const fallback =
        font.category === 'monospace' ? 'monospace' : font.category === 'serif' ? 'serif' : 'sans-serif';
      const fontStack = `'${font.family}', ${fallback}`;
      const canvas = document.createElement('canvas');
      const padX = 72;
      const padY = 64;
      const renderSize = Math.max(48, fontSize * 2);
      const ctx = canvas.getContext('2d');

      ctx.font = `400 ${renderSize}px ${fontStack}`;
      const metrics = ctx.measureText(text);
      const w = Math.max(760, Math.min(2200, Math.ceil(metrics.width) + padX * 2));
      const h = Math.ceil(renderSize * 1.6 + padY * 2 + 40);

      canvas.width = w;
      canvas.height = h;

      ctx.fillStyle = specBg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = specFg;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.globalAlpha = 1;

      ctx.fillStyle = specFg;
      ctx.font = `400 ${renderSize}px ${fontStack}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, padX, h / 2 - 14);

      ctx.fillStyle = specFg;
      ctx.globalAlpha = 0.65;
      ctx.font = "500 22px 'JetBrains Mono', monospace";
      ctx.fillText(`${font.family}  ·  ${font.category}  ·  ${specBg} / ${specFg}`, padX, h - 48);
      ctx.globalAlpha = 1;

      const link = document.createElement('a');
      link.download = `${font.id}-specimen.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(`Saved PNG specimen for ${font.family}!`);
    },
    [fontSize, onNotify, previewText, specBg, specFg, specUppercase],
  );

  return (
    <div className="controls-stack">
      {/* Top Preview & Search Bar */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">Open-Source Font Browser (DaFont-Style Preview)</span>
          <span className="badge badge--pass">
            {catalogSource === 'loading' && (
              <>
                <Loader2 size={12} /> Loading 1,500+ fonts…
              </>
            )}
            {catalogSource === 'live' && `${catalog.length.toLocaleString()} live fonts`}
            {catalogSource === 'fallback' && `${catalog.length} curated offline fonts`}
          </span>
        </div>
        <div className="panel__body controls-stack">
          <div className="font-toolbar">
            <div className="field">
              <label className="field__label" htmlFor="dafont-preview-input">
                Type Your Word to Preview All Fonts
              </label>
              <input
                id="dafont-preview-input"
                className="input"
                style={{ fontSize: '15px', padding: '10px 12px' }}
                placeholder="Type your brand name, headline, or quote..."
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
              />
            </div>

            <div className="field">
              <span className="field__label">
                <span>Preview Size</span>
                <span>{fontSize} px</span>
              </span>
              <input
                type="range"
                min="20"
                max="76"
                step="2"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="font-search-input">
                Search {catalog.length.toLocaleString()} Fonts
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
                  style={{ paddingLeft: '32px' }}
                  placeholder="e.g. Playfair, Roboto, Mono..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="chip-group">
            {CATEGORIES.map((cat) => (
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
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              paddingTop: '10px',
              borderTop: '1px solid var(--rule-subtle)',
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink-secondary)' }}>
              Export &amp; Preview Colors:
            </span>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
              <input
                type="color"
                value={specBg}
                onChange={(e) => setSpecBg(e.target.value.toUpperCase())}
                aria-label="Specimen background color"
              />
              <span>BG</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
              <input
                type="color"
                value={specFg}
                onChange={(e) => setSpecFg(e.target.value.toUpperCase())}
                aria-label="Specimen text color"
              />
              <span>Text</span>
            </label>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                const prev = specBg;
                setSpecBg(specFg);
                setSpecFg(prev);
              }}
              title="Swap preview colors"
            >
              <ArrowLeftRight size={12} /> Swap
            </button>
            <button
              type="button"
              className={`chip ${specUppercase ? 'is-active' : ''}`}
              onClick={() => setSpecUppercase((v) => !v)}
            >
              ALL CAPS
            </button>
            <div className="chip-group" style={{ marginLeft: 'auto' }}>
              {QUICK_SPECIMEN_COLORS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  title={`${p.name} (${p.bg} / ${p.fg})`}
                  onClick={() => {
                    setSpecBg(p.bg);
                    setSpecFg(p.fg);
                  }}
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
                  <span style={{ width: '10px', height: '14px', background: p.bg, border: '1px solid rgba(0,0,0,0.12)' }} />
                  <span style={{ width: '10px', height: '14px', background: p.fg }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trusted Free Open-Source Font Libraries Directory */}
      <div className="panel panel--paper">
        <div className="panel__head">
          <span className="panel__title">More Free Open-Source Font Libraries (Commercial Safe)</span>
        </div>
        <div className="panel__body">
          <div className="font-lib-grid">
            {TRUSTED_LIBRARIES.map((lib) => (
              <a
                key={lib.name}
                href={lib.url}
                target="_blank"
                rel="noreferrer"
                className="font-lib-card"
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '13.5px' }}>{lib.name}</strong>
                  <ExternalLink size={12} color="var(--ink-muted)" />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)' }}>
                  {lib.count}
                </span>
                <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>{lib.note}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: '11.5px',
          color: 'var(--ink-muted)',
        }}
      >
        <span>
          Showing {visibleFonts.length} of {filtered.length.toLocaleString()} matching fonts
        </span>
      </div>

      {/* Live Specimen List */}
      <div className="specimen-list">
        {visibleFonts.map((font) => {
          const fallback =
            font.category === 'monospace' ? 'monospace' : font.category === 'serif' ? 'serif' : 'sans-serif';
          return (
            <article key={font.id} className="specimen-row">
              <div className="specimen-row__top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '15px' }}>{font.family}</strong>
                  <span
                    className="chip"
                    style={{ padding: '2px 8px', fontSize: '11px', cursor: 'default', textTransform: 'capitalize' }}
                  >
                    {font.category}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{font.note}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => handleCopyCss(font)}
                  >
                    <Copy size={12} /> Copy CSS
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => handleSavePreviewPng(font)}
                  >
                    <Download size={13} /> Save PNG
                  </button>
                  <a
                    href={font.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--sm btn--primary"
                  >
                    Download <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              <div
                className="specimen-row__preview"
                style={{
                  fontFamily: `'${font.family}', ${fallback}`,
                  fontSize: `${fontSize}px`,
                  lineHeight: 1.18,
                  background: specBg,
                  color: specFg,
                  textTransform: specUppercase ? 'uppercase' : 'none',
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-xs)',
                }}
              >
                {previewText || 'The quick brown fox jumps over the lazy dog.'}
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
            Load 20 more fonts ({(filtered.length - visibleCount).toLocaleString()} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
