import { useCallback, useMemo, useState } from 'react';
import { Copy, Eye, Info, Search } from 'lucide-react';
import { OPEN_SWATCH_BOOK, SWATCH_FAMILIES } from '../../constants/swatchBook';
import { getReadableInk, hexToHsl, hexToRgb } from '../../utils/colorMath';

export default function SwatchBookTab({ onNotify, onSendToContrast }) {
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
            <strong>Open Print Swatch Book:</strong> Curated pigment chips with HEX, RGB, CMYK, and
            pairing guidance. Original open-source reference codes (<code>PHI-xxx</code>) — not
            affiliated with Pantone®. Free for any project.
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel__body">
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

            <div style={{ position: 'relative', minWidth: '220px' }}>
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
                placeholder="Search name, code, HEX..."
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

                <div className="fan-chip__footer">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--ink-muted)' }}>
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
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => onSendToContrast(sw.hex, sw.pairWith)}
                  >
                    <Eye size={12} /> Contrast
                  </button>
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
