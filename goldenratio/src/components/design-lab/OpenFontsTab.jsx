import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardCopy,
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
import { normalizeHex } from '../../utils/colorMath';

const PAGE_SIZE = 24;
const CATALOG_CACHE_KEY = 'phi-atelier-fontsource-catalog-v1';
let memoryCatalogCache = null;

function readCachedCatalog() {
  if (memoryCatalogCache && memoryCatalogCache.length) return memoryCatalogCache;
  try {
    const raw = window.sessionStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryCatalogCache = parsed;
      return parsed;
    }
  } catch {
    // ignore storage quota/privacy errors
  }
  return null;
}

function writeCachedCatalog(items) {
  memoryCatalogCache = items;
  try {
    window.sessionStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota/privacy errors
  }
}

const TEXT_EFFECTS = [
  { id: 'solid', label: 'Clean' },
  { id: 'outline', label: 'Outline' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'retro3d', label: 'Retro 3D' },
  { id: 'glow', label: 'Glow' },
  { id: 'gradient', label: 'Gradient' },
];

function getFontSpecimenUrl(item) {
  if (item.type && item.type !== 'google') {
    return `https://fontsource.org/fonts/${encodeURIComponent(item.id)}`;
  }
  return `https://fonts.google.com/specimen/${encodeURIComponent(item.family).replace(/%20/g, '+')}`;
}

function pickAvailableWeight(weights, preferred = 400) {
  if (!Array.isArray(weights) || weights.length === 0) return preferred;
  if (weights.includes(preferred)) return preferred;
  return [...weights].sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred))[0];
}

function getFallbackCatalog() {
  return OPEN_FONTS.map((f) => ({
    id: f.id,
    family: f.name,
    category: f.category,
    tags: f.tags,
    weights: [400],
    styles: ['normal'],
    type: 'google',
    note: f.note,
    url: f.url,
  }));
}

function loadGoogleFontStylesheet(familyName, weight = 400, italic = false) {
  const safeId = familyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const variantKey = `${weight}${italic ? 'i' : ''}`;
  const id = `gf-preview-${safeId}-${variantKey}`;
  const existing = document.getElementById(id);
  if (existing) {
    if (existing.dataset.loaded === 'true') return Promise.resolve();
    return new Promise((resolve) => {
      const timer = window.setTimeout(resolve, 2500);
      const done = () => {
        window.clearTimeout(timer);
        resolve();
      };
      existing.addEventListener('load', done, { once: true });
      existing.addEventListener('error', done, { once: true });
    });
  }

  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    const encoded = encodeURIComponent(familyName).replace(/%20/g, '+');
    const axis = italic ? `:ital,wght@1,${weight}` : weight !== 400 ? `:wght@${weight}` : '';
    link.href = `https://fonts.googleapis.com/css2?family=${encoded}${axis}&display=swap`;
    const timer = window.setTimeout(resolve, 2500);
    const done = () => {
      window.clearTimeout(timer);
      link.dataset.loaded = 'true';
      resolve();
    };
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    document.head.appendChild(link);
  });
}

function drawTextLineWithTracking(ctx, text, x, y, trackingPx, align, mode = 'fill') {
  const draw = (str, px, py) => {
    if (mode === 'stroke') ctx.strokeText(str, px, py);
    else ctx.fillText(str, px, py);
  };
  if (!trackingPx) {
    ctx.textAlign = align;
    draw(text, x, y);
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
    draw(ch, cursorX, y);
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
  initialQuery = '',
  initialTextColor = '',
}) {
  const [catalog, setCatalog] = useState(() => readCachedCatalog() || getFallbackCatalog());
  const [catalogSource, setCatalogSource] = useState(() =>
    readCachedCatalog() ? 'live' : 'loading',
  );

  // Primary Controls (always visible, super clean)
  const [previewText, setPreviewText] = useState('DESIGN YOUR VOICE');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState(initialQuery);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Preview appearance & Canva text effects
  const [previewSurface, setPreviewSurface] = useState('checker'); // 'checker' | 'light' | 'dark'
  const [textColor, setTextColor] = useState(initialTextColor || '#181615');
  const [effectId, setEffectId] = useState('solid');
  const [effectAccent, setEffectAccent] = useState('#B84A27');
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

  // Fetch live 1,700+ Fontsource catalog once (cached in memory + sessionStorage)
  useEffect(() => {
    if (readCachedCatalog()) return undefined;

    let active = true;
    const controller = new AbortController();

    async function fetchCatalog() {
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
          const tags = inferDaFontTags(item.family, cat, item.id);
          const curatedNote = CURATED_NOTE_BY_ID.get(item.id);
          return {
            id: item.id,
            family: item.family,
            category: cat,
            tags,
            weights: Array.isArray(item.weights) && item.weights.length ? item.weights : [400],
            styles: Array.isArray(item.styles) && item.styles.length ? item.styles : ['normal'],
            type: item.type || 'google',
            note:
              curatedNote ||
              `${item.weights?.length || 1} wt · ${(item.subsets || ['latin']).slice(0, 2).join(', ')}`,
            url: getFontSpecimenUrl(item),
            rank: curatedIndex.has(item.id) ? curatedIndex.get(item.id) : 10000,
          };
        });

        // Sort curated rare/display fonts first, then alphabetically
        mapped.sort((a, b) => a.rank - b.rank || a.family.localeCompare(b.family));
        writeCachedCatalog(mapped);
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
    visibleFonts.forEach((f) => {
      const wt = pickAvailableWeight(f.weights, 400);
      loadGoogleFontStylesheet(f.family, wt, specItalic && f.styles?.includes('italic'));
    });
  }, [specItalic, visibleFonts]);

  const handleCopyCss = useCallback(
    async (font) => {
      const slug = encodeURIComponent(font.family).replace(/%20/g, '+');
      const wt = pickAvailableWeight(font.weights, 400);
      const axis = specItalic
        ? `:ital,wght@1,${wt}`
        : wt !== 400
          ? `:wght@${wt}`
          : '';
      const fallback =
        font.category === 'monospace' ? 'monospace' : font.category === 'serif' ? 'serif' : 'sans-serif';
      const snippet = `@import url('https://fonts.googleapis.com/css2?family=${slug}${axis}&display=swap');\nfont-family: '${font.family}', ${fallback};\nfont-weight: ${wt};${specItalic ? '\nfont-style: italic;' : ''}`;
      try {
        await navigator.clipboard.writeText(snippet);
        onNotify(`Copied CSS for ${font.family}`);
      } catch {
        onNotify(`font-family: '${font.family}'`);
      }
    },
    [onNotify, specItalic],
  );

  /**
   * Builds a tightly cropped high-resolution PNG canvas (with optional Canva-ready text effect).
   * Shared by both Download PNG (No BG) and Copy PNG (paste straight into Canva with Ctrl+V!).
   */
  const renderFontCanvas = useCallback(
    async (font) => {
      const weight = pickAvailableWeight(font.weights, 400);
      const useTrueItalic = specItalic && (font.styles ? font.styles.includes('italic') : true);
      await loadGoogleFontStylesheet(font.family, weight, useTrueItalic);

      const fallback =
        font.category === 'monospace'
          ? 'monospace'
          : font.category === 'serif'
            ? 'serif'
            : 'sans-serif';
      const fontStack = `'${font.family}', ${fallback}`;
      const rawText = (previewText || '').trim() || 'DESIGN YOUR VOICE';
      const formatted = specUppercase ? rawText.toUpperCase() : rawText;
      const lines = formatted.split(/\r?\n/).map((l) => l.trimEnd());
      let renderSize = Math.max(64, Math.round(fontSize * exportScale));
      const stylePrefix = specItalic ? 'italic ' : '';

      if (document.fonts && document.fonts.load) {
        try {
          await document.fonts.load(`${stylePrefix}${weight} ${renderSize}px "${font.family}"`);
          await document.fonts.ready;
        } catch {
          // proceed safely
        }
      }

      const measureLayout = (size) => {
        const probe = document.createElement('canvas').getContext('2d');
        probe.font = `${stylePrefix}${weight} ${size}px ${fontStack}`;
        const trackingPx = size * trackingEm;
        const lineStep = size * lineHeightVal;

        let maxLineW = 100;
        let topPadExtra = Math.round(size * 0.25);
        let bottomPadExtra = Math.round(size * 0.25);

        lines.forEach((line, idx) => {
          const safeLine = line || ' ';
          const w = measureTrackedWidth(probe, safeLine, trackingPx);
          if (w > maxLineW) maxLineW = w;
          const m = probe.measureText(safeLine);
          if (idx === 0 && typeof m.actualBoundingBoxAscent === 'number') {
            topPadExtra = Math.max(topPadExtra, Math.ceil(m.actualBoundingBoxAscent * 0.24));
          }
          if (idx === lines.length - 1 && typeof m.actualBoundingBoxDescent === 'number') {
            bottomPadExtra = Math.max(bottomPadExtra, Math.ceil(m.actualBoundingBoxDescent * 1.2));
          }
        });

        const fxExtra =
          effectId === 'glow'
            ? Math.round(size * 0.38)
            : effectId === 'shadow'
              ? Math.round(size * 0.24)
              : effectId === 'retro3d'
                ? Math.round(size * 0.14)
                : 0;
        const padX = Math.round(size * 0.32) + fxExtra;
        const padTop = Math.round(size * 0.24) + topPadExtra + fxExtra;
        const padBottom = Math.round(size * 0.2) + bottomPadExtra + fxExtra;
        const rawW = Math.ceil(maxLineW + padX * 2);
        const rawH = Math.ceil(padTop + size + (lines.length - 1) * lineStep + padBottom);
        return { trackingPx, lineStep, padX, padTop, padBottom, rawW, rawH };
      };

      let layout = measureLayout(renderSize);
      const MAX_DIM = 4096;
      if (layout.rawW > MAX_DIM || layout.rawH > MAX_DIM) {
        const shrink = Math.min(MAX_DIM / layout.rawW, MAX_DIM / layout.rawH);
        renderSize = Math.max(24, Math.floor(renderSize * shrink * 0.98));
        layout = measureLayout(renderSize);
        onNotify?.('Text was very wide/tall — auto-scaled to fit 4096px max canvas.');
      }

      const { trackingPx, lineStep, padX, padTop, padBottom, rawW, rawH } = layout;
      const canvasW = Math.min(MAX_DIM, Math.max(180, rawW));
      const canvasH = Math.min(MAX_DIM, Math.max(120, rawH));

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

      ctx.font = `${stylePrefix}${weight} ${renderSize}px ${fontStack}`;
      ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      const startX =
        textAlign === 'center' ? canvasW / 2 : textAlign === 'right' ? canvasW - padX : padX;
      const firstBaselineY = padTop + Math.round(renderSize * 0.82);

      const drawAll = (ox = 0, oy = 0, mode = 'fill') => {
        lines.forEach((line, idx) => {
          drawTextLineWithTracking(
            ctx,
            line,
            startX + ox,
            firstBaselineY + idx * lineStep + oy,
            trackingPx,
            textAlign,
            mode,
          );
        });
      };

      if (effectId === 'outline') {
        ctx.strokeStyle = textColor;
        ctx.lineWidth = Math.max(2, Math.round(renderSize * 0.04));
        drawAll(0, 0, 'stroke');
      } else if (effectId === 'shadow') {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
        ctx.shadowBlur = Math.round(renderSize * 0.14);
        ctx.shadowOffsetX = Math.round(renderSize * 0.045);
        ctx.shadowOffsetY = Math.round(renderSize * 0.06);
        ctx.fillStyle = textColor;
        drawAll(0, 0, 'fill');
        ctx.restore();
      } else if (effectId === 'retro3d') {
        const depth = Math.max(3, Math.round(renderSize * 0.065));
        ctx.fillStyle = effectAccent;
        for (let step = depth; step >= 1; step -= Math.max(1, Math.round(depth / 8))) {
          drawAll(step, step, 'fill');
        }
        ctx.fillStyle = textColor;
        drawAll(0, 0, 'fill');
      } else if (effectId === 'glow') {
        ctx.save();
        ctx.shadowColor = effectAccent;
        ctx.shadowBlur = Math.round(renderSize * 0.28);
        ctx.fillStyle = effectAccent;
        drawAll(0, 0, 'fill');
        ctx.shadowBlur = Math.round(renderSize * 0.12);
        ctx.fillStyle = textColor;
        drawAll(0, 0, 'fill');
        ctx.restore();
      } else if (effectId === 'gradient') {
        const grad = ctx.createLinearGradient(0, padTop, canvasW, canvasH - padBottom);
        grad.addColorStop(0, textColor);
        grad.addColorStop(1, effectAccent);
        ctx.fillStyle = grad;
        drawAll(0, 0, 'fill');
      } else {
        ctx.fillStyle = textColor;
        drawAll(0, 0, 'fill');
      }

      return canvas;
    },
    [
      effectAccent,
      effectId,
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

  const handleExportTransparentPng = useCallback(
    async (font) => {
      setExportingId(font.id);
      try {
        const canvas = await renderFontCanvas(font);
        const link = document.createElement('a');
        const suffix = transparentExport ? 'no-bg' : 'solid';
        const fxSuffix = effectId !== 'solid' ? `-${effectId}` : '';
        link.download = `${font.id}${fxSuffix}-${suffix}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

        onNotify(
          transparentExport
            ? `Saved transparent PNG (${font.family}) — drag into Canva!`
            : `Saved PNG (${font.family})!`,
        );
      } finally {
        setExportingId(null);
      }
    },
    [effectId, onNotify, renderFontCanvas, transparentExport],
  );

  const handleCopyPngToClipboard = useCallback(
    async (font) => {
      setExportingId(`copy-${font.id}`);
      const suffix = transparentExport ? 'no-bg' : 'solid';
      const fxSuffix = effectId !== 'solid' ? `-${effectId}` : '';
      const filename = `${font.id}${fxSuffix}-${suffix}.png`;
      let canvas = null;
      try {
        canvas = await renderFontCanvas(font);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob && navigator.clipboard && typeof window.ClipboardItem === 'function') {
          await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
          onNotify(`Copied PNG (${font.family}) — press Ctrl+V in Canva!`);
        } else {
          const link = document.createElement('a');
          link.download = filename;
          link.href = canvas.toDataURL('image/png');
          link.click();
          onNotify('Clipboard image blocked — downloaded PNG instead!');
        }
      } catch {
        if (canvas) {
          const link = document.createElement('a');
          link.download = filename;
          link.href = canvas.toDataURL('image/png');
          link.click();
          onNotify('Clipboard image blocked — downloaded PNG instead!');
        } else {
          onNotify('Could not export PNG — please try again.');
        }
      } finally {
        setExportingId(null);
      }
    },
    [effectId, onNotify, renderFontCanvas, transparentExport],
  );

  const getPreviewEffectStyle = () => {
    if (effectId === 'outline') {
      return {
        color: 'transparent',
        WebkitTextStroke: `1.5px ${textColor}`,
      };
    }
    if (effectId === 'shadow') {
      return {
        color: textColor,
        textShadow: '3px 4px 10px rgba(0, 0, 0, 0.32)',
      };
    }
    if (effectId === 'retro3d') {
      return {
        color: textColor,
        textShadow: `1px 1px 0 ${effectAccent}, 2px 2px 0 ${effectAccent}, 3px 3px 0 ${effectAccent}, 4px 4px 0 ${effectAccent}`,
      };
    }
    if (effectId === 'glow') {
      return {
        color: textColor,
        textShadow: `0 0 8px ${effectAccent}, 0 0 20px ${effectAccent}`,
      };
    }
    if (effectId === 'gradient') {
      return {
        backgroundImage: `linear-gradient(120deg, ${textColor}, ${effectAccent})`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      };
    }
    return { color: textColor };
  };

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
                  <Loader2 size={11} className="spin" /> Loading 1,700+…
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
                  value={normalizeHex(textColor)}
                  onChange={(e) => setTextColor(e.target.value.toUpperCase())}
                  aria-label="Text color"
                />
                <div className="seg-toggle" role="group" aria-label="Preview background">
                  <button
                    type="button"
                    aria-pressed={previewSurface === 'checker'}
                    className={`seg-toggle__btn ${previewSurface === 'checker' ? 'is-active' : ''}`}
                    onClick={() => {
                      setPreviewSurface('checker');
                      if (textColor === '#F6F3EC' || textColor === '#FFFFFF') setTextColor('#181615');
                    }}
                    title="Checkerboard shows transparent no-BG export"
                  >
                    No BG
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewSurface === 'light'}
                    className={`seg-toggle__btn ${previewSurface === 'light' ? 'is-active' : ''}`}
                    onClick={() => {
                      setPreviewSurface('light');
                      if (textColor === '#F6F3EC' || textColor === '#FFFFFF') setTextColor('#181615');
                    }}
                    title="Light preview"
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewSurface === 'dark'}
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

          {/* Row 2: One-Click Canva Text Effects + Accent (only when needed) */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 14px',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid var(--rule-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="field__label" style={{ margin: 0 }}>Text Style:</span>
              <div className="chip-group">
                {TEXT_EFFECTS.map((fx) => (
                  <button
                    key={fx.id}
                    type="button"
                    className={`chip ${effectId === fx.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setEffectId(fx.id);
                      if (fx.id === 'glow' && previewSurface === 'light') {
                        setPreviewSurface('dark');
                        if (textColor === '#181615') setTextColor('#FFFFFF');
                      }
                    }}
                  >
                    {fx.label}
                  </button>
                ))}
              </div>
            </div>

            {['retro3d', 'glow', 'gradient'].includes(effectId) && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                <input
                  type="color"
                  value={effectAccent}
                  onChange={(e) => setEffectAccent(e.target.value.toUpperCase())}
                  aria-label="Effect accent color"
                />
                <span>{effectId === 'gradient' ? 'End Color' : effectId === 'glow' ? 'Glow Color' : '3D Color'}</span>
              </label>
            )}
          </div>

          {/* Row 3: DaFont-Style Categories */}
          <div className="chip-group">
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
                    rel="noopener noreferrer"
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
          <strong>Copy PNG</strong> → press <strong>Ctrl+V</strong> straight inside Canva, or download <strong>PNG (No BG)</strong>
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
          const isCopying = exportingId === `copy-${font.id}`;
          const isBusy = isExporting || isCopying;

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
                    title="Copy CSS @import"
                  >
                    <Copy size={12} /> CSS
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm"
                    disabled={isBusy}
                    onClick={() => handleCopyPngToClipboard(font)}
                    title="Copy transparent PNG to clipboard — paste straight into Canva (Ctrl+V)"
                  >
                    {isCopying ? <Loader2 size={12} className="spin" /> : <ClipboardCopy size={12} />}
                    Copy PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    disabled={isBusy}
                    onClick={() => handleExportTransparentPng(font)}
                    title={
                      transparentExport
                        ? 'Download tightly-cropped transparent PNG (no background)'
                        : 'Download PNG with solid background'
                    }
                  >
                    {isExporting ? <Loader2 size={13} className="spin" /> : <Download size={13} />}
                    {transparentExport ? 'PNG (No BG)' : 'Save PNG'}
                  </button>
                  <a
                    href={font.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--sm btn--icon"
                    title={`Open ${font.family} specimen`}
                    aria-label={`Open ${font.family} specimen`}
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
                  textTransform: specUppercase ? 'uppercase' : 'none',
                  whiteSpace: 'pre-wrap',
                }}
              >
                <span style={getPreviewEffectStyle()}>
                  {previewText || 'DESIGN YOUR VOICE'}
                </span>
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
