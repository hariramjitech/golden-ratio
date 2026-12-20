import { useCallback, useMemo, useState } from 'react';
import { Download, ExternalLink, Search } from 'lucide-react';
import { FONT_CATEGORIES, OPEN_FONTS } from '../../constants/openFonts';

export default function OpenFontsTab({ onNotify }) {
  const [previewText, setPreviewText] = useState('Proportion shapes perception');
  const [category, setCategory] = useState('All');
  const [fontSize, setFontSize] = useState(44);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPEN_FONTS.filter((f) => {
      const matchCat = category === 'All' || f.category === category;
      const matchQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.bestFor.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  const handleSavePreviewPng = useCallback(
    async (font) => {
      const text = previewText.trim() || font.name;
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // continue safely
        }
      }

      const canvas = document.createElement('canvas');
      const padX = 72;
      const padY = 64;
      const renderSize = Math.max(48, fontSize * 2);
      const ctx = canvas.getContext('2d');

      ctx.font = `400 ${renderSize}px ${font.family}`;
      const metrics = ctx.measureText(text);
      const w = Math.max(760, Math.min(2200, Math.ceil(metrics.width) + padX * 2));
      const h = Math.ceil(renderSize * 1.6 + padY * 2 + 40);

      canvas.width = w;
      canvas.height = h;

      // Clean archival background
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#E0D9CA';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);

      ctx.fillStyle = '#181615';
      ctx.font = `400 ${renderSize}px ${font.family}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, padX, h / 2 - 14);

      ctx.fillStyle = '#6E675E';
      ctx.font = "500 22px 'JetBrains Mono', monospace";
      ctx.fillText(`${font.name}  ·  ${font.license}  ·  ${font.category}`, padX, h - 48);

      const link = document.createElement('a');
      link.download = `${font.id}-specimen.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(`Saved PNG specimen for ${font.name}!`);
    },
    [fontSize, onNotify, previewText],
  );

  return (
    <div className="controls-stack">
      {/* DaFont-style top preview bar */}
      <div className="panel">
        <div className="panel__head">
          <span className="panel__title">Type Your Word to Preview All Fonts</span>
          <span className="badge badge--pass">{filtered.length} SIL OFL Fonts · Free Commercial Use</span>
        </div>
        <div className="panel__body controls-stack">
          <div className="font-toolbar">
            <div className="field">
              <label className="field__label" htmlFor="dafont-preview-input">
                Custom Preview Text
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
                min="22"
                max="78"
                step="2"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="font-search-input">
                Filter Fonts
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
                  placeholder="Search font or mood..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="chip-group">
            {FONT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Specimen List */}
      <div className="specimen-list">
        {filtered.map((font) => (
          <article key={font.id} className="specimen-row">
            <div className="specimen-row__top">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '15px' }}>{font.name}</strong>
                <span className="chip" style={{ padding: '2px 8px', fontSize: '11px', cursor: 'default' }}>
                  {font.category}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{font.bestFor}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge--pass">{font.license}</span>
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
                  Download Font <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <div
              className="specimen-row__preview"
              style={{
                fontFamily: font.family,
                fontSize: `${fontSize}px`,
                lineHeight: 1.15,
              }}
            >
              {previewText || 'The quick brown fox jumps over the lazy dog.'}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
