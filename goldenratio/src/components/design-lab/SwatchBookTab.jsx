import { useCallback, useMemo, useState } from 'react';
import { Copy, Download, Eye, Info, Palette, Search } from 'lucide-react';
import { OPEN_SWATCH_BOOK, SWATCH_FAMILIES } from '../../constants/swatchBook';
import { getReadableInk, hexToHsl, hexToRgb } from '../../utils/colorMath';

export default function SwatchBookTab({ onNotify, onSendToContrast, onSendToPoster }) {
  const [family, setFamily] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPEN_SWATCH_BOOK.filter((item) => {
      const matchFamily = family === 'All' || item.family === family;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.hex.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q) ||
        item.usage.toLowerCase().includes(q);
      return matchFamily && matchQuery;
    });
  }, [family, query]);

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
    const lines = filtered.map((sw) => {
      const slug = sw.code.toLowerCase();
      return `  --${slug}: ${sw.hex}; /* ${sw.name} · CMYK ${sw.cmyk} */`;
    });
    const css = `:root {\n  /* PHI Atelier Open Color Book (${filtered.length} swatches) */\n${lines.join('\n')}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      onNotify(`Copied CSS variables for ${filtered.length} swatches!`);
    } catch {
      onNotify(`Prepared ${filtered.length} CSS variables.`);
    }
  }, [filtered, onNotify]);

  const handleDownloadJson = useCallback(() => {
    const payload = filtered.map((sw) => ({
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
    onNotify(`Downloaded JSON color book (${filtered.length} swatches)!`);
  }, [family, filtered, onNotify]);

  const handleDownloadChipPng = useCallback(
    (sw) => {
      const rgb = hexToRgb(sw.hex);
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');

      // White fan-deck card background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 720, 960);

      // Large color chip block
      ctx.fillStyle = sw.hex;
      ctx.fillRect(42, 42, 636, 620);

      // Card hairline border
      ctx.strokeStyle = '#E5E0D6';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 680, 920);

      // Typography block below color
      ctx.fillStyle = '#181615';
      ctx.font = "700 44px 'Space Grotesk', sans-serif";
      ctx.fillText(sw.code, 52, 728);

      ctx.font = "600 30px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(sw.name, 52, 774);

      ctx.fillStyle = '#57534E';
      ctx.font = "500 22px 'JetBrains Mono', monospace";
      ctx.fillText(`HEX ${sw.hex}   ·   RGB ${rgb.r}, ${rgb.g}, ${rgb.b}`, 52, 830);
      ctx.fillText(`CMYK ${sw.cmyk}   ·   ${sw.family}`, 52, 868);

      ctx.fillStyle = '#8A847A';
      ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText('PHI Atelier Open Print Color Book', 52, 912);

      const link = document.createElement('a');
      link.download = `${sw.code.toLowerCase()}-${sw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(`Saved swatch card PNG for ${sw.name}!`);
    },
    [onNotify],
  );

  return (
    <div className="controls-stack">
      <div className="info-callout" style={{ padding: '14px 18px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--ink-secondary)',
          }}
        >
          <Info size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Full Open Print Color Book ({OPEN_SWATCH_BOOK.length} Swatches):</strong>{' '}
            Complete fan-deck across 13 families (reds, pinks, neons, pastels, metallics, earth,
            neutrals) with accurate HEX, RGB, CMYK, and HSL. Original open-source codes (
            <code>PHI-xxx</code>) — official Pantone® PMS books are proprietary/licensed by Pantone
            LLC, so this deck gives you a full free-for-commercial-use alternative.
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">
            Showing {filtered.length} of {OPEN_SWATCH_BOOK.length} colors
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--sm" onClick={handleCopyFilteredCss}>
              <Copy size={12} /> Copy CSS
            </button>
            <button type="button" className="btn btn--sm btn--primary" onClick={handleDownloadJson}>
              <Download size={12} /> Export JSON
            </button>
          </div>
        </div>
        <div className="panel__body controls-stack">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div className="chip-group">
              {SWATCH_FAMILIES.map((fam) => (
                <button
                  key={fam}
                  type="button"
                  className={`chip ${family === fam ? 'is-active' : ''}`}
                  onClick={() => setFamily(fam)}
                >
                  {fam}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', minWidth: '240px' }}>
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
                className="input"
                style={{ paddingLeft: '32px' }}
                placeholder="Search name, code, HEX, neon..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search color swatches"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="fan-deck-grid">
        {filtered.map((sw) => {
          const rgb = hexToRgb(sw.hex);
          const hsl = hexToHsl(sw.hex);
          const ink = getReadableInk(sw.hex);

          return (
            <article key={sw.code} className="fan-chip">
              <div className="fan-chip__color" style={{ background: sw.hex, color: ink }}>
                <span className="fan-chip__code">{sw.code}</span>
                <button
                  type="button"
                  className="fan-chip__copy"
                  style={{ color: ink, borderColor: ink }}
                  onClick={() => handleCopy(sw.hex, sw.name)}
                  title={`Copy ${sw.hex}`}
                >
                  {sw.hex} <Copy size={11} />
                </button>
              </div>

              <div className="fan-chip__body">
                <div className="fan-chip__name">{sw.name}</div>
                <div className="fan-chip__usage">{sw.usage}</div>

                <div className="fan-chip__specs">
                  <div>
                    <span>RGB</span>
                    <button
                      type="button"
                      className="spec-link"
                      onClick={() => handleCopy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'RGB')}
                    >
                      {rgb.r}, {rgb.g}, {rgb.b}
                    </button>
                  </div>
                  <div>
                    <span>CMYK</span>
                    <button
                      type="button"
                      className="spec-link"
                      onClick={() => handleCopy(`CMYK(${sw.cmyk})`, 'CMYK')}
                    >
                      {sw.cmyk}
                    </button>
                  </div>
                  <div>
                    <span>HSL</span>
                    <span>
                      {Math.round(hsl.h)}° · {Math.round(hsl.s)}% · {Math.round(hsl.l)}%
                    </span>
                  </div>
                </div>

                <div className="fan-chip__footer" style={{ flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--ink-muted)' }}>
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '2px',
                        background: sw.pairWith,
                        border: '1px solid var(--rule-strong)',
                      }}
                    />
                    Pair: {sw.pairWith}
                  </span>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {onSendToPoster && (
                      <button
                        type="button"
                        className="btn btn--sm"
                        title="Use this color in Poster Studio"
                        onClick={() => onSendToPoster(sw)}
                      >
                        <Palette size={11} /> Poster
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--sm"
                      title="Download swatch card PNG"
                      onClick={() => handleDownloadChipPng(sw)}
                    >
                      <Download size={11} />
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => onSendToContrast(sw.hex, sw.pairWith)}
                    >
                      <Eye size={12} /> Contrast
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="panel">
          <div className="panel__body" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
            No swatches matched &ldquo;{query}&rdquo;. Try clearing your search.
          </div>
        </div>
      )}
    </div>
  );
}
