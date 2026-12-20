import { useCallback, useMemo, useState } from 'react';
import { Download, Eye, EyeOff, RotateCcw } from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import { POSTER_ASPECTS, POSTER_LAYOUTS, POSTER_THEMES } from '../../constants/posterThemes';
import { INV_PHI, PHI_COMPLEMENT } from '../../utils/goldenMath';
import { exportPosterPng } from '../../utils/posterCanvas';

const DEFAULT_CONTENT = {
  kicker: 'EXHIBITION · NO. 016',
  headline: 'The Architecture of Proportion',
  subtitle: 'A quiet study on space, rhythm, and the 1 : 1.618 interval.',
  body: 'Open monograph exploring Swiss typography, botanical spirals, and harmonic design grids.',
  metaLeft: 'φ = 1.618033',
  metaRight: 'OPEN STUDIO · 2026',
};

export default function PosterStudio({ onNotify }) {
  const [aspectId, setAspectId] = useState(POSTER_ASPECTS[0].id);
  const [layout, setLayout] = useState(POSTER_LAYOUTS[0].id);
  const [themeId, setThemeId] = useState(POSTER_THEMES[0].id);
  const [customColors, setCustomColors] = useState({
    bg: POSTER_THEMES[0].bg,
    ink: POSTER_THEMES[0].ink,
    accent: POSTER_THEMES[0].accent,
    muted: POSTER_THEMES[0].muted,
  });
  const [pairingId, setPairingId] = useState(FONT_PAIRINGS[0].id);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [scaleFactor, setScaleFactor] = useState(1.0);
  const [marginPct, setMarginPct] = useState(8);
  const [showOverlay, setShowOverlay] = useState(true);
  const [exporting, setExporting] = useState(false);

  const aspect = useMemo(
    () => POSTER_ASPECTS.find((a) => a.id === aspectId) || POSTER_ASPECTS[0],
    [aspectId],
  );
  const pairing = useMemo(
    () => FONT_PAIRINGS.find((p) => p.id === pairingId) || FONT_PAIRINGS[0],
    [pairingId],
  );

  const handleSelectTheme = useCallback((theme) => {
    setThemeId(theme.id);
    setCustomColors({
      bg: theme.bg,
      ink: theme.ink,
      accent: theme.accent,
      muted: theme.muted,
    });
  }, []);

  const handleContentChange = useCallback((key, val) => {
    setContent((prev) => ({ ...prev, [key]: val }));
  }, []);

  const handleReset = useCallback(() => {
    setAspectId(POSTER_ASPECTS[0].id);
    setLayout(POSTER_LAYOUTS[0].id);
    handleSelectTheme(POSTER_THEMES[0]);
    setPairingId(FONT_PAIRINGS[0].id);
    setContent(DEFAULT_CONTENT);
    setScaleFactor(1.0);
    setMarginPct(8);
    setShowOverlay(true);
    onNotify('Poster reset to default Golden layout.');
  }, [handleSelectTheme, onNotify]);

  const handleDownload = useCallback(async () => {
    setExporting(true);
    try {
      const dataUrl = await exportPosterPng({
        aspect,
        layout,
        theme: customColors,
        pairing,
        content,
        scaleFactor,
        marginPct,
      });
      const link = document.createElement('a');
      link.download = `phi-poster-${layout}-${aspect.id}.png`;
      link.href = dataUrl;
      link.click();
      onNotify(`Downloaded ${aspect.width * 2}×${aspect.height * 2}px PNG poster!`);
    } catch {
      onNotify('Could not export poster PNG in this browser.');
    } finally {
      setExporting(false);
    }
  }, [aspect, content, customColors, layout, marginPct, onNotify, pairing, scaleFactor]);

  const isSplit = layout === 'asymmetric-split';
  const isCentered = layout === 'monument';
  const isSpiralFocal = layout === 'spiral-focal';

  return (
    <section aria-label="Golden Ratio Poster Design Studio">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>PLATE 03</span>
            <span>·</span>
            <span>GOLDEN POSTER COMPOSER</span>
          </div>
          <h1 className="plate-title">Poster Design Studio</h1>
        </div>
        <p className="plate-desc">
          Compose balanced posters directly on a <strong>1 : 1.618</strong> Golden grid. Switch
          archetypes, tune typography and color palettes, inspect the live spiral overlay, and
          export a crisp 2× PNG locally.
        </p>
      </div>

      <div className="workbench-grid workbench-grid--wide-right">
        {/* Controls Column */}
        <aside className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Format &amp; Layout</span>
              <button type="button" className="btn btn--sm" onClick={handleReset}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            <div className="panel__body controls-stack">
              <div className="field">
                <span className="field__label">Aspect Ratio</span>
                <div className="chip-group">
                  {POSTER_ASPECTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={`chip ${aspectId === a.id ? 'is-active' : ''}`}
                      onClick={() => setAspectId(a.id)}
                    >
                      {a.label} ({a.ratioLabel})
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Golden Layout Archetype</span>
                <div className="chip-group">
                  {POSTER_LAYOUTS.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className={`chip ${layout === l.id ? 'is-active' : ''}`}
                      onClick={() => setLayout(l.id)}
                      title={l.desc}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="poster-pairing">
                  Typography Pairing
                </label>
                <select
                  id="poster-pairing"
                  className="select"
                  value={pairingId}
                  onChange={(e) => setPairingId(e.target.value)}
                >
                  {FONT_PAIRINGS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.displayName} / {p.bodyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <span className="field__label">
                  <span>Type Scale Factor</span>
                  <span>{Math.round(scaleFactor * 100)}%</span>
                </span>
                <input
                  type="range"
                  min="0.72"
                  max="1.28"
                  step="0.02"
                  value={scaleFactor}
                  onChange={(e) => setScaleFactor(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <span className="field__label">
                  <span>Outer Margin</span>
                  <span>{marginPct}%</span>
                </span>
                <input
                  type="range"
                  min="5"
                  max="14"
                  step="1"
                  value={marginPct}
                  onChange={(e) => setMarginPct(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Palette</span>
            </div>
            <div className="panel__body controls-stack">
              <div className="chip-group">
                {POSTER_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`chip ${themeId === t.id ? 'is-active' : ''}`}
                    onClick={() => handleSelectTheme(t)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '2px',
                        background: t.bg,
                        border: `2px solid ${t.accent}`,
                      }}
                    />
                    {t.name}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <label className="field">
                  <span className="field__label">Ground</span>
                  <input
                    type="color"
                    value={customColors.bg}
                    onChange={(e) => {
                      setThemeId('custom');
                      setCustomColors((prev) => ({ ...prev, bg: e.target.value }));
                    }}
                  />
                </label>
                <label className="field">
                  <span className="field__label">Ink</span>
                  <input
                    type="color"
                    value={customColors.ink}
                    onChange={(e) => {
                      setThemeId('custom');
                      setCustomColors((prev) => ({ ...prev, ink: e.target.value }));
                    }}
                  />
                </label>
                <label className="field">
                  <span className="field__label">Accent</span>
                  <input
                    type="color"
                    value={customColors.accent}
                    onChange={(e) => {
                      setThemeId('custom');
                      setCustomColors((prev) => ({ ...prev, accent: e.target.value }));
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Copy &amp; Metadata</span>
            </div>
            <div className="panel__body controls-stack">
              <div className="field">
                <label className="field__label" htmlFor="p-kicker">Kicker</label>
                <input
                  id="p-kicker"
                  className="input"
                  value={content.kicker}
                  onChange={(e) => handleContentChange('kicker', e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="p-head">Headline</label>
                <input
                  id="p-head"
                  className="input"
                  value={content.headline}
                  onChange={(e) => handleContentChange('headline', e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="p-sub">Subtitle</label>
                <input
                  id="p-sub"
                  className="input"
                  value={content.subtitle}
                  onChange={(e) => handleContentChange('subtitle', e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="p-body">Body Copy</label>
                <textarea
                  id="p-body"
                  className="textarea"
                  value={content.body}
                  onChange={(e) => handleContentChange('body', e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div className="field">
                  <label className="field__label" htmlFor="p-ml">Left Foot</label>
                  <input
                    id="p-ml"
                    className="input"
                    value={content.metaLeft}
                    onChange={(e) => handleContentChange('metaLeft', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-mr">Right Foot</label>
                  <input
                    id="p-mr"
                    className="input"
                    value={content.metaRight}
                    onChange={(e) => handleContentChange('metaRight', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Live Poster Stage */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <button
              type="button"
              className={`btn btn--sm ${showOverlay ? 'is-active' : ''}`}
              onClick={() => setShowOverlay((v) => !v)}
            >
              {showOverlay ? <Eye size={14} /> : <EyeOff size={14} />}
              {showOverlay ? 'Hide Golden Grid' : 'Show Golden Grid'}
            </button>

            <button
              type="button"
              className="btn btn--primary"
              onClick={handleDownload}
              disabled={exporting}
            >
              <Download size={14} />
              {exporting ? 'Rendering PNG…' : `Export High-Res PNG (${aspect.width * 2}×${aspect.height * 2})`}
            </button>
          </div>

          <div className="poster-stage">
            <div
              className="poster-frame"
              style={{
                aspectRatio: `${aspect.width} / ${aspect.height}`,
                backgroundColor: customColors.bg,
                color: customColors.ink,
                padding: `${marginPct}%`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                textAlign: isCentered ? 'center' : 'left',
              }}
            >
              {/* Split background field */}
              {isSplit && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${PHI_COMPLEMENT * 100}%`,
                    background: customColors.accent,
                    zIndex: 0,
                  }}
                />
              )}

              {/* Spiral focal disc */}
              {isSpiralFocal && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: `${INV_PHI * 100}%`,
                    top: `${PHI_COMPLEMENT * 100}%`,
                    width: '44%',
                    aspectRatio: '1 / 1',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: customColors.accent,
                    zIndex: 0,
                  }}
                />
              )}

              {/* Swiss horizontal phi rules */}
              {layout === 'swiss-grid' && (
                <>
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: `${marginPct}%`,
                      right: `${marginPct}%`,
                      top: `${PHI_COMPLEMENT * 100}%`,
                      borderTop: `1px solid ${customColors.ink}`,
                      opacity: 0.22,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: `${marginPct}%`,
                      right: `${marginPct}%`,
                      top: `${INV_PHI * 100}%`,
                      borderTop: `1px solid ${customColors.ink}`,
                      opacity: 0.22,
                    }}
                  />
                </>
              )}

              {/* Monument inset frame */}
              {isCentered && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: '5.5%',
                    border: `1.5px solid ${customColors.accent}`,
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Top Row */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isCentered ? 'center' : 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: pairing.monoFamily,
                    fontSize: `${10 * scaleFactor}px`,
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    color: customColors.accent,
                    textTransform: 'uppercase',
                  }}
                >
                  {content.kicker}
                </span>
                {layout === 'swiss-grid' && (
                  <span
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: customColors.accent,
                    }}
                  />
                )}
              </div>

              {/* Center / Focal Typography */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  marginTop: isSpiralFocal ? 'auto' : '12px',
                  marginBottom: isSpiralFocal ? '18px' : 'auto',
                }}
              >
                <h2
                  style={{
                    fontFamily: pairing.displayFamily,
                    fontWeight: pairing.displayWeight,
                    fontSize: `clamp(1.6rem, ${3.3 * scaleFactor}vw, ${3.2 * scaleFactor}rem)`,
                    lineHeight: 1.02,
                    letterSpacing: '-0.025em',
                    color: customColors.ink,
                    marginBottom: '12px',
                  }}
                >
                  {content.headline}
                </h2>
                {!isSplit && (
                  <p
                    style={{
                      fontFamily: pairing.bodyFamily,
                      fontSize: `${13.5 * scaleFactor}px`,
                      lineHeight: 1.42,
                      color: customColors.muted,
                      maxWidth: isCentered ? '88%' : '92%',
                      margin: isCentered ? '0 auto' : 0,
                    }}
                  >
                    {content.subtitle}
                  </p>
                )}
              </div>

              {/* Bottom Field */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  color: isSplit ? '#FAF8F5' : customColors.ink,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                {isSplit && (
                  <p
                    style={{
                      fontFamily: pairing.bodyFamily,
                      fontSize: `${14 * scaleFactor}px`,
                      lineHeight: 1.4,
                      fontWeight: 500,
                      color: '#FAF8F5',
                    }}
                  >
                    {content.subtitle}
                  </p>
                )}
                <p
                  style={{
                    fontFamily: pairing.bodyFamily,
                    fontSize: `${11 * scaleFactor}px`,
                    lineHeight: 1.55,
                    opacity: 0.85,
                    maxWidth: isCentered ? '84%' : '90%',
                    margin: isCentered ? '0 auto' : 0,
                  }}
                >
                  {content.body}
                </p>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: isCentered ? 'center' : 'space-between',
                    gap: '14px',
                    fontFamily: pairing.monoFamily,
                    fontSize: `${9.5 * scaleFactor}px`,
                    letterSpacing: '0.08em',
                    color: isSplit ? 'rgba(250,248,245,0.85)' : customColors.muted,
                    paddingTop: '8px',
                    borderTop: `1px solid ${
                      isSplit ? 'rgba(255,255,255,0.28)' : 'rgba(24,22,21,0.14)'
                    }`,
                  }}
                >
                  <span>{content.metaLeft}</span>
                  <span>{content.metaRight}</span>
                </div>
              </div>

              {/* Live Golden Ratio SVG Overlay */}
              {showOverlay && (
                <GoldenOverlaySvg
                  width={aspect.width}
                  height={aspect.height}
                  mode="all"
                  color="#D4AF37"
                  opacity={0.55}
                  strokeWidth={2}
                  className="poster-overlay-svg"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
