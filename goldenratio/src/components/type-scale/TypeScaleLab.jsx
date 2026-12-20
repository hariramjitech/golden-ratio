import { useCallback, useMemo, useState } from 'react';
import { Copy, Minus, Plus, RotateCcw } from 'lucide-react';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import { SCALE_RATIO_PRESETS, TYPE_ROLES } from '../../constants/ratioPresets';
import { calculateTypeScale, PHI } from '../../utils/goldenMath';
import { clamp } from '../../utils/colorMath';

function safeClamp(val, min, max) {
  return clamp(val, min, max);
}

export default function TypeScaleLab({ onNotify }) {
  const [baseSize, setBaseSize] = useState(16);
  const [ratio, setRatio] = useState(1.618);
  const [rounding, setRounding] = useState('half');
  const [pairingId, setPairingId] = useState(FONT_PAIRINGS[0].id);
  const [stepOffsets, setStepOffsets] = useState({});
  const [overrides, setOverrides] = useState({});
  const [exportFormat, setExportFormat] = useState('css');

  const pairing = useMemo(
    () => FONT_PAIRINGS.find((p) => p.id === pairingId) || FONT_PAIRINGS[0],
    [pairingId],
  );

  const scale = useMemo(
    () => calculateTypeScale(baseSize, ratio, TYPE_ROLES, { rounding, overrides, stepOffsets }),
    [baseSize, ratio, rounding, overrides, stepOffsets],
  );

  const handleAdjustBase = useCallback((delta) => {
    setBaseSize((prev) => safeClamp(Math.round((prev + delta) * 10) / 10, 10, 32));
  }, []);

  const handleAdjustRatio = useCallback((delta) => {
    setRatio((prev) => safeClamp(Math.round((prev + delta) * 1000) / 1000, 1.05, 2.0));
  }, []);

  const handleRoleStep = useCallback((roleId, delta) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[roleId];
      return next;
    });
    setStepOffsets((prev) => ({
      ...prev,
      [roleId]: Math.round(((prev[roleId] || 0) + delta) * 100) / 100,
    }));
  }, []);

  const handleRoleOverride = useCallback((roleId, rawValue) => {
    const parsed = parseFloat(rawValue);
    if (Number.isNaN(parsed)) return;
    setOverrides((prev) => ({
      ...prev,
      [roleId]: safeClamp(parsed, 8, 160),
    }));
  }, []);

  const handleResetRole = useCallback((roleId) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[roleId];
      return next;
    });
    setStepOffsets((prev) => {
      const next = { ...prev };
      delete next[roleId];
      return next;
    });
  }, []);

  const handleResetAll = useCallback(() => {
    setBaseSize(16);
    setRatio(1.618);
    setStepOffsets({});
    setOverrides({});
    onNotify('Reset scale to φ = 1.618 (16px base).');
  }, [onNotify]);

  const exportCode = useMemo(() => {
    if (exportFormat === 'tailwind') {
      const entries = scale
        .map(
          (row) =>
            `  '${row.id}': ['${row.sizeRem}rem', { lineHeight: '${row.lineHeight}', letterSpacing: '${row.letterSpacingEm}em' }], // ${row.sizePx}px`,
        )
        .join('\n');
      return `// tailwind.config.js — Ratio ${ratio.toFixed(3)} · Base ${baseSize}px\nfontSize: {\n${entries}\n},`;
    }
    if (exportFormat === 'json') {
      const tokenObj = {
        meta: { basePx: baseSize, ratio, fontDisplay: pairing.displayName, fontBody: pairing.bodyName },
        scale: Object.fromEntries(
          scale.map((row) => [
            row.id,
            {
              px: row.sizePx,
              rem: row.sizeRem,
              lineHeight: row.lineHeight,
              letterSpacing: `${row.letterSpacingEm}em`,
            },
          ]),
        ),
      };
      return JSON.stringify(tokenObj, null, 2);
    }
    const vars = scale
      .map(
        (row) =>
          `  --text-${row.id}: ${row.sizeRem}rem; /* ${row.sizePx}px · lh ${row.lineHeight} · ls ${row.letterSpacingEm}em */`,
      )
      .join('\n');
    return `:root {\n  --type-base: ${baseSize}px;\n  --type-ratio: ${ratio.toFixed(3)};\n${vars}\n}`;
  }, [baseSize, exportFormat, pairing.bodyName, pairing.displayName, ratio, scale]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(exportCode);
      onNotify(`Copied ${exportFormat.toUpperCase()} scale tokens!`);
    } catch {
      onNotify('Select the code block to copy manually.');
    }
  }, [exportCode, exportFormat, onNotify]);

  const hasCustomEdits = Object.keys(overrides).length > 0 || Object.keys(stepOffsets).length > 0;

  return (
    <section aria-label="Golden Ratio Typography Scale Calculator">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>PLATE 02</span>
            <span>·</span>
            <span>MODULAR TYPE SCALE</span>
          </div>
          <h1 className="plate-title">Font Size Calculator</h1>
        </div>
        <p className="plate-desc">
          Enter your base font size and adjust the <strong>+ / −</strong> controls to calculate
          Display, Headings, Subtitle, Body, and Caption in the Golden Ratio. Override any single
          role, type directly into the preview, and export production CSS.
        </p>
      </div>

      <div className="workbench-grid">
        {/* Left Control Rail */}
        <aside className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Base Size &amp; Ratio</span>
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleResetAll}
                title="Reset all controls"
              >
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            <div className="panel__body controls-stack">
              <div className="field">
                <span className="field__label">
                  <span>Base Body Size</span>
                  <span>{baseSize} px ({(baseSize / 16).toFixed(3)} rem)</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => handleAdjustBase(-1)}
                      aria-label="Decrease base font size"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min="10"
                      max="32"
                      step="0.5"
                      value={baseSize}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) setBaseSize(safeClamp(v, 10, 32));
                      }}
                      aria-label="Base font size in pixels"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustBase(1)}
                      aria-label="Increase base font size"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="chip-group">
                    {[14, 16, 18].map((px) => (
                      <button
                        key={px}
                        type="button"
                        className={`chip ${baseSize === px ? 'is-active' : ''}`}
                        onClick={() => setBaseSize(px)}
                      >
                        {px}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="field">
                <span className="field__label">
                  <span>Scale Multiplier</span>
                  <span>{ratio.toFixed(3)}</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => handleAdjustRatio(-0.025)}
                      aria-label="Decrease scale ratio"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min="1.05"
                      max="2.0"
                      step="0.005"
                      value={ratio}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) setRatio(safeClamp(v, 1.05, 2.0));
                      }}
                      aria-label="Scale ratio multiplier"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustRatio(0.025)}
                      aria-label="Increase scale ratio"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className={`chip ${Math.abs(ratio - PHI) < 0.005 ? 'is-active' : ''}`}
                    onClick={() => setRatio(1.618)}
                  >
                    Snap φ
                  </button>
                </div>
                <input
                  type="range"
                  min="1.05"
                  max="2.0"
                  step="0.002"
                  value={ratio}
                  onChange={(e) => setRatio(Number(e.target.value))}
                  style={{ marginTop: '6px' }}
                />
              </div>

              <div className="field">
                <span className="field__label">Ratio Presets</span>
                <div className="chip-group">
                  {SCALE_RATIO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`chip ${Math.abs(ratio - preset.value) < 0.005 ? 'is-active' : ''}`}
                      onClick={() => setRatio(preset.value)}
                      title={preset.note}
                    >
                      {preset.name} ({preset.value})
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field__label">Rounding Mode</span>
                <div className="chip-group">
                  {[
                    { id: 'exact', label: 'Exact (0.01)' },
                    { id: 'half', label: 'Half px (0.5)' },
                    { id: 'whole', label: 'Whole px' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      className={`chip ${rounding === mode.id ? 'is-active' : ''}`}
                      onClick={() => setRounding(mode.id)}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="type-pairing-select">
                  Specimen Font Pairing
                </label>
                <select
                  id="type-pairing-select"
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
            </div>
          </div>

          {/* Code Export Panel */}
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Export Tokens</span>
              <button type="button" className="btn btn--sm btn--primary" onClick={handleCopyCode}>
                <Copy size={12} /> Copy
              </button>
            </div>
            <div className="panel__body controls-stack">
              <div className="chip-group">
                {['css', 'tailwind', 'json'].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`chip ${exportFormat === fmt ? 'is-active' : ''}`}
                    onClick={() => setExportFormat(fmt)}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
              <pre className="code-block">
                <code>{exportCode}</code>
              </pre>
            </div>
          </div>
        </aside>

        {/* Interactive Hierarchy Table */}
        <div className="panel">
          <div className="panel__head">
            <span className="panel__title">
              Live Type Specimen · Click any sample text to edit
            </span>
            <span className="badge badge--pass">
              {hasCustomEdits ? 'Custom tweaks active' : `Pure ${ratio.toFixed(3)}× scale`}
            </span>
          </div>

          <div>
            {scale.map((row) => {
              const isHeading = ['display', 'h1', 'h2', 'h3'].includes(row.id);
              const fontFamily = isHeading
                ? pairing.displayFamily
                : row.id === 'caption'
                  ? pairing.monoFamily
                  : pairing.bodyFamily;

              return (
                <div key={row.id} className="scale-row">
                  <div className="scale-row__meta">
                    <span className="scale-row__name">{row.label}</span>
                    <span className="scale-row__tag">
                      {row.tag} · φ^{row.effectiveStep.toFixed(2)}
                    </span>
                    <span className="scale-row__specs">
                      {row.sizeRem}rem · lh {row.lineHeight} · ls {row.letterSpacingEm}em
                    </span>
                  </div>

                  <div className="scale-row__controls">
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => handleRoleStep(row.id, -0.25)}
                        title="Step size down by -0.25"
                        aria-label={`Decrease ${row.label} step`}
                      >
                        <Minus size={13} />
                      </button>
                      <input
                        type="number"
                        step="0.5"
                        value={row.sizePx}
                        onChange={(e) => handleRoleOverride(row.id, e.target.value)}
                        aria-label={`${row.label} font size in px`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRoleStep(row.id, 0.25)}
                        title="Step size up by +0.25"
                        aria-label={`Increase ${row.label} step`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    {(row.isOverridden || row.offset !== 0) && (
                      <button
                        type="button"
                        className="btn btn--sm"
                        style={{ width: 'fit-content', padding: '2px 8px', fontSize: '11px' }}
                        onClick={() => handleResetRole(row.id)}
                      >
                        <RotateCcw size={10} /> Revert ({row.computedPx}px)
                      </button>
                    )}
                  </div>

                  <div
                    className="scale-row__specimen"
                    contentEditable
                    suppressContentEditableWarning
                    style={{
                      fontFamily,
                      fontWeight: isHeading ? pairing.displayWeight : 400,
                      fontSize: `${Math.min(row.sizePx, 78)}px`,
                      lineHeight: row.lineHeight,
                      letterSpacing: `${row.letterSpacingEm}em`,
                    }}
                  >
                    {row.sample}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
