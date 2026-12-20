import { useCallback, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Eye,
  Grid3X3,
  Info,
  Layers,
  Palette,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FAN_DECK_STRIPS,
  findClosestSwatches,
  OPEN_SWATCH_BOOK,
  SWATCH_COLLECTIONS,
  SWATCH_FAMILIES,
} from '../../constants/swatchBook';
import { getReadableInk, hexToHsl, hexToRgb, normalizeHex } from '../../utils/colorMath';

const GRID_PAGE = 48;
const STRIP_PAGE = 24;

export default function SwatchBookTab({ onNotify, onSendToContrast, onSendToPoster, activeTrend }) {
  const [viewMode, setViewMode] = useState('strips'); // 'strips' | 'grid'
  const [family, setFamily] = useState('All');
  const [collection, setCollection] = useState('All');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Closest-HEX matcher (Pantone-style shade lookup)
  const [matchMode, setMatchMode] = useState(false);
  const [matchHex, setMatchHex] = useState(activeTrend?.palette?.accent || '#B84A27');

  // Pagination & selected swatch inspector drawer
  const [visibleCount, setVisibleCount] = useState(viewMode === 'strips' ? STRIP_PAGE : GRID_PAGE);
  const [selectedSwatch, setSelectedSwatch] = useState(null);

  const handleSetViewMode = useCallback((mode) => {
    setViewMode(mode);
    setVisibleCount(mode === 'strips' ? STRIP_PAGE : GRID_PAGE);
  }, []);

  const filteredSwatches = useMemo(() => {
    if (matchMode) {
      return findClosestSwatches(normalizeHex(matchHex), 24);
    }
    const q = query.trim().toLowerCase();
    return OPEN_SWATCH_BOOK.filter((item) => {
      if (family !== 'All' && item.family !== family) return false;
      if (collection !== 'All' && item.collection !== collection) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.hex.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q) ||
        item.collection.toLowerCase().includes(q) ||
        item.usage.toLowerCase().includes(q)
      );
    });
  }, [collection, family, matchHex, matchMode, query]);

  const filteredStrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAN_DECK_STRIPS.filter((strip) => {
      if (family !== 'All' && strip.family !== family) return false;
      if (collection !== 'All' && strip.collection !== collection) return false;
      if (!q) return true;
      return (
        strip.title.toLowerCase().includes(q) ||
        strip.id.toLowerCase().includes(q) ||
        strip.family.toLowerCase().includes(q) ||
        strip.collection.toLowerCase().includes(q) ||
        strip.swatches.some(
          (sw) =>
            sw.name.toLowerCase().includes(q) ||
            sw.code.toLowerCase().includes(q) ||
            sw.hex.toLowerCase().includes(q),
        )
      );
    });
  }, [collection, family, query]);

  const handleCopy = useCallback(
    async (value, label) => {
      try {
        await navigator.clipboard.writeText(value);
        onNotify(`Copied ${label}: ${value}`);
      } catch {
        onNotify(`${label}: ${value}`);
      }
    },
    [onNotify],
  );

  const handleCopyFilteredCss = useCallback(async () => {
    const sample = filteredSwatches.slice(0, 200);
    const lines = sample.map((sw) => {
      const slug = sw.code.toLowerCase();
      return `  --${slug}: ${sw.hex}; /* ${sw.name} · CMYK ${sw.cmyk} */`;
    });
    const css = `:root {\n  /* PHI Atelier Open Color Book (${sample.length} of ${filteredSwatches.length} swatches) */\n${lines.join('\n')}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      onNotify(`Copied CSS variables for ${sample.length} swatches!`);
    } catch {
      onNotify(`Prepared ${sample.length} CSS variables.`);
    }
  }, [filteredSwatches, onNotify]);

  const handleDownloadJson = useCallback(() => {
    const payload = filteredSwatches.map((sw) => ({
      ...sw,
      rgb: hexToRgb(sw.hex),
      hsl: hexToHsl(sw.hex),
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `phi-color-book-${family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded JSON color book (${filteredSwatches.length} swatches)!`);
  }, [family, filteredSwatches, onNotify]);

  const handleDownloadChipPng = useCallback(
    (sw) => {
      const rgb = hexToRgb(sw.hex);
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 720, 960);

      ctx.fillStyle = sw.hex;
      ctx.fillRect(42, 42, 636, 620);

      ctx.strokeStyle = '#E5E0D6';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 680, 920);

      ctx.fillStyle = '#181615';
      ctx.font = "700 44px 'Space Grotesk', sans-serif";
      ctx.fillText(sw.code, 52, 728);

      ctx.font = "600 30px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(sw.name, 52, 774);

      ctx.fillStyle = '#57534E';
      ctx.font = "500 22px 'JetBrains Mono', monospace";
      ctx.fillText(`HEX ${sw.hex}   ·   RGB ${rgb.r}, ${rgb.g}, ${rgb.b}`, 52, 830);
      ctx.fillText(`CMYK ${sw.cmyk}   ·   ${sw.collection}`, 52, 868);

      ctx.fillStyle = '#8A847A';
      ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText('PHI Atelier Open Print Fan Deck', 52, 912);

      const link = document.createElement('a');
      link.download = `${sw.code.toLowerCase()}-${sw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(`Saved swatch card PNG for ${sw.name}!`);
    },
    [onNotify],
  );

  const activeFilterCount = (family !== 'All' ? 1 : 0) + (collection !== 'All' ? 1 : 0);

  return (
    <div className="controls-stack">
      {/* ── Compact Toolbar ─────────────────────────────────────────────────── */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">
            {matchMode
              ? `Closest matches to ${normalizeHex(matchHex)}`
              : `${OPEN_SWATCH_BOOK.length.toLocaleString()} Colors · ${FAN_DECK_STRIPS.length} Fan Strips`}
          </span>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="seg-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`seg-toggle__btn ${viewMode === 'strips' && !matchMode ? 'is-active' : ''}`}
                onClick={() => {
                  setMatchMode(false);
                  handleSetViewMode('strips');
                }}
                title="Fan-deck strip view"
              >
                <Layers size={13} /> Fan Strips
              </button>
              <button
                type="button"
                className={`seg-toggle__btn ${viewMode === 'grid' && !matchMode ? 'is-active' : ''}`}
                onClick={() => {
                  setMatchMode(false);
                  handleSetViewMode('grid');
                }}
                title="Swatch chip grid"
              >
                <Grid3X3 size={13} /> Chips
              </button>
            </div>

            <button
              type="button"
              className={`btn btn--sm ${matchMode ? 'btn--accent' : ''}`}
              onClick={() => setMatchMode((v) => !v)}
            >
              <Palette size={12} /> Find Closest
            </button>

            <button
              type="button"
              className={`btn btn--sm ${showFilters ? 'is-active' : ''}`}
              onClick={() => setShowFilters((v) => !v)}
            >
              <SlidersHorizontal size={12} /> Filters
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>
        </div>

        <div className="panel__body controls-stack" style={{ gap: '12px' }}>
          {/* Primary Row: Search OR Closest Color Picker */}
          {matchMode ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <input
                type="color"
                value={normalizeHex(matchHex)}
                onChange={(e) => setMatchHex(e.target.value.toUpperCase())}
                aria-label="Pick target color to match"
              />
              <input
                className="input"
                style={{ maxWidth: '160px', fontFamily: 'var(--font-mono)' }}
                value={matchHex}
                onChange={(e) => setMatchHex(e.target.value)}
                onBlur={(e) => setMatchHex(normalizeHex(e.target.value))}
                placeholder="#B84A27"
              />
              <span style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                Showing the 24 perceptually closest colors from our {OPEN_SWATCH_BOOK.length.toLocaleString()}-color fan deck.
              </span>
              {activeTrend && (
                <button
                  type="button"
                  className="btn btn--sm"
                  style={{ marginLeft: 'auto' }}
                  onClick={() => setMatchHex(activeTrend.palette.accent)}
                >
                  Match {activeTrend.name} Accent
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '460px' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="Search color name, code, HEX, neon, skin, foil..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(viewMode === 'strips' ? STRIP_PAGE : GRID_PAGE);
                  }}
                  aria-label="Search color database"
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {activeTrend && (
                  <button
                    type="button"
                    className={`chip ${family === activeTrend.swatchFamily ? 'is-active' : ''}`}
                    onClick={() => {
                      setFamily((cur) =>
                        cur === activeTrend.swatchFamily ? 'All' : activeTrend.swatchFamily,
                      );
                      setVisibleCount(viewMode === 'strips' ? STRIP_PAGE : GRID_PAGE);
                    }}
                  >
                    Trend: {activeTrend.swatchFamily}
                  </button>
                )}
                <button type="button" className="btn btn--sm" onClick={handleCopyFilteredCss}>
                  <Copy size={12} /> Copy CSS
                </button>
                <button type="button" className="btn btn--sm" onClick={handleDownloadJson}>
                  <Download size={12} /> JSON
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Collection & Family Filters */}
          {!matchMode && showFilters && (
            <div className="drawer-section controls-stack" style={{ gap: '12px' }}>
              <div className="field">
                <span className="field__label">Collection Deck</span>
                <div className="chip-group">
                  {SWATCH_COLLECTIONS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      className={`chip ${collection === col ? 'is-active' : ''}`}
                      onClick={() => {
                        setCollection(col);
                        setVisibleCount(viewMode === 'strips' ? STRIP_PAGE : GRID_PAGE);
                      }}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">
                  <span>Color Family</span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      className="spec-link"
                      onClick={() => {
                        setFamily('All');
                        setCollection('All');
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </span>
                <div className="chip-group">
                  {SWATCH_FAMILIES.map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      className={`chip ${family === fam ? 'is-active' : ''}`}
                      onClick={() => {
                        setFamily(fam);
                        setVisibleCount(viewMode === 'strips' ? STRIP_PAGE : GRID_PAGE);
                      }}
                    >
                      {fam}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Subtle Legal Note */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '11.5px', color: 'var(--ink-muted)' }}>
            <Info size={13} style={{ flexShrink: 0 }} />
            <span>
              Original open-source fan deck (<code>PHI-xxx</code> / <code>C/M/P/N/E/S/F/G</code>) —
              free for commercial use. Official Pantone® PMS books are proprietary/licensed by Pantone LLC.
            </span>
          </div>
        </div>
      </div>

      {/* ── Selected Swatch Inspector Bar ───────────────────────────────────── */}
      {selectedSwatch && (
        <div className="panel swatch-inspector">
          <div
            className="swatch-inspector__chip"
            style={{
              background: selectedSwatch.hex,
              color: getReadableInk(selectedSwatch.hex),
            }}
          >
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700 }}>
              {selectedSwatch.code}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700 }}>
              {selectedSwatch.hex}
            </span>
          </div>

          <div className="swatch-inspector__info">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, margin: 0 }}>{selectedSwatch.name}</h3>
                <p style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                  {selectedSwatch.collection} · {selectedSwatch.family} · {selectedSwatch.usage}
                </p>
              </div>
              <button
                type="button"
                className="btn btn--sm btn--icon"
                onClick={() => setSelectedSwatch(null)}
                aria-label="Close swatch inspector"
              >
                <X size={14} />
              </button>
            </div>

            <div className="swatch-inspector__specs">
              <button type="button" className="spec-pill" onClick={() => handleCopy(selectedSwatch.hex, 'HEX')}>
                <span>HEX</span> <strong>{selectedSwatch.hex}</strong> <Copy size={11} />
              </button>
              <button
                type="button"
                className="spec-pill"
                onClick={() => {
                  const rgb = hexToRgb(selectedSwatch.hex);
                  handleCopy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'RGB');
                }}
              >
                <span>RGB</span>{' '}
                <strong>
                  {(() => {
                    const rgb = hexToRgb(selectedSwatch.hex);
                    return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
                  })()}
                </strong>{' '}
                <Copy size={11} />
              </button>
              <button
                type="button"
                className="spec-pill"
                onClick={() => handleCopy(`CMYK(${selectedSwatch.cmyk})`, 'CMYK')}
              >
                <span>CMYK</span> <strong>{selectedSwatch.cmyk}</strong> <Copy size={11} />
              </button>
              <span className="spec-pill" style={{ cursor: 'default' }}>
                <span>HSL</span>{' '}
                <strong>
                  {(() => {
                    const hsl = hexToHsl(selectedSwatch.hex);
                    return `${Math.round(hsl.h)}° ${Math.round(hsl.s)}% ${Math.round(hsl.l)}%`;
                  })()}
                </strong>
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
              {onSendToPoster && (
                <button
                  type="button"
                  className="btn btn--sm btn--primary"
                  onClick={() => onSendToPoster(selectedSwatch)}
                >
                  <Palette size={12} /> Use in Pairings
                </button>
              )}
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => onSendToContrast(selectedSwatch.hex, selectedSwatch.pairWith)}
              >
                <Eye size={12} /> Check Contrast
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => handleDownloadChipPng(selectedSwatch)}
              >
                <Download size={12} /> Swatch Card PNG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── FAN STRIPS VIEW (Pantone-Style Book Blades) ─────────────────────── */}
      {!matchMode && viewMode === 'strips' && (
        <>
          <div className="fan-strips-grid">
            {filteredStrips.slice(0, visibleCount).map((strip) => (
              <article key={strip.id} className="fan-strip">
                <div className="fan-strip__bars">
                  {strip.swatches.map((sw) => {
                    const ink = getReadableInk(sw.hex);
                    const isSelected = selectedSwatch?.code === sw.code;
                    return (
                      <button
                        key={sw.code}
                        type="button"
                        className={`fan-strip__bar ${isSelected ? 'is-selected' : ''}`}
                        style={{ background: sw.hex, color: ink }}
                        onClick={() => {
                          setSelectedSwatch(sw);
                          handleCopy(sw.hex, sw.name);
                        }}
                        title={`${sw.code} · ${sw.name} (${sw.hex}) — click to copy & inspect`}
                      >
                        <span className="fan-strip__bar-name">{sw.code}</span>
                        <span className="fan-strip__bar-hex">{sw.hex}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="fan-strip__foot">
                  <strong>{strip.title}</strong>
                  <span>{strip.collection}</span>
                </div>
              </article>
            ))}
          </div>

          {visibleCount < filteredStrips.length && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6px' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setVisibleCount((c) => c + STRIP_PAGE)}
              >
                Load more strips ({filteredStrips.length - visibleCount} remaining)
              </button>
            </div>
          )}

          {filteredStrips.length === 0 && (
            <div className="panel">
              <div className="panel__body" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                No color strips matched &ldquo;{query}&rdquo;. Try clearing your search or filters.
              </div>
            </div>
          )}
        </>
      )}

      {/* ── CHIP GRID VIEW (Also used for Closest Color Matches) ────────────── */}
      {(matchMode || viewMode === 'grid') && (
        <>
          <div className="fan-deck-grid">
            {filteredSwatches.slice(0, visibleCount).map((sw) => {
              const rgb = hexToRgb(sw.hex);
              const ink = getReadableInk(sw.hex);

              return (
                <article
                  key={sw.code}
                  className="fan-chip"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedSwatch(sw)}
                >
                  <div className="fan-chip__color" style={{ background: sw.hex, color: ink }}>
                    <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="fan-chip__code">{sw.code}</span>
                      {typeof sw.similarity === 'number' && (
                        <span className="fan-chip__code" style={{ opacity: 1 }}>
                          {sw.similarity}% match
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="fan-chip__copy"
                      style={{ color: ink, borderColor: ink }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(sw.hex, sw.name);
                      }}
                      title={`Copy ${sw.hex}`}
                    >
                      {sw.hex} <Copy size={11} />
                    </button>
                  </div>

                  <div className="fan-chip__body">
                    <div className="fan-chip__name">{sw.name}</div>
                    <div className="fan-chip__specs" style={{ borderTop: 0, paddingTop: 0 }}>
                      <div>
                        <span>RGB</span>
                        <span>
                          {rgb.r}, {rgb.g}, {rgb.b}
                        </span>
                      </div>
                      <div>
                        <span>CMYK</span>
                        <span>{sw.cmyk}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {!matchMode && visibleCount < filteredSwatches.length && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6px' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setVisibleCount((c) => c + GRID_PAGE)}
              >
                Load more colors ({(filteredSwatches.length - visibleCount).toLocaleString()} remaining)
              </button>
            </div>
          )}

          {filteredSwatches.length === 0 && (
            <div className="panel">
              <div className="panel__body" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                No swatches matched &ldquo;{query}&rdquo;. Try clearing your search or filters.
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
