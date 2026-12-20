import { useCallback, useMemo, useState } from 'react';
import { Copy, Minus, Plus, RotateCcw } from 'lucide-react';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import { SCALE_RATIO_PRESETS, TYPE_ROLES } from '../../constants/ratioPresets';
import { calculateGoldenChain, calculateTypeScale, PHI } from '../../utils/goldenMath';
import { clamp } from '../../utils/colorMath';

function safeClamp(val, min, max) {
  return clamp(val, min, max);
}

const ANCHOR_LABELS = ['H1', 'Display', 'H2', 'Body', 'Custom'];

export default function TypeScaleLab({ onNotify }) {
  const [mode, setMode] = useState('chain');

  // Shared ratio / rounding / font pairing
  const [ratio, setRatio] = useState(1.618);
  const [rounding, setRounding] = useState('exact');
  const [pairingId, setPairingId] = useState(FONT_PAIRINGS[0].id);
  const [exportFormat, setExportFormat] = useState('css');

  // Chained ±N calculator state (e.g. H1 = 50px, +5 up / -5 down)
  const [anchorLabel, setAnchorLabel] = useState('H1');
  const [anchorSize, setAnchorSize] = useState(50);
  const [stepsUp, setStepsUp] = useState(5);
  const [stepsDown, setStepsDown] = useState(5);

  // Role-based hierarchy state
  const [baseSize, setBaseSize] = useState(16);
  const [stepOffsets, setStepOffsets] = useState({});
  const [overrides, setOverrides] = useState({});

  const pairing = useMemo(
    () => FONT_PAIRINGS.find((p) => p.id === pairingId) || FONT_PAIRINGS[0],
    [pairingId],
  );

  const chainRows = useMemo(
    () => calculateGoldenChain(anchorSize, ratio, stepsUp, stepsDown, rounding),
    [anchorSize, ratio, stepsUp, stepsDown, rounding],
  );

  const scale = useMemo(
    () => calculateTypeScale(baseSize, ratio, TYPE_ROLES, { rounding, overrides, stepOffsets }),
    [baseSize, ratio, rounding, overrides, stepOffsets],
  );

  const handleAdjustAnchor = useCallback((delta) => {
    setAnchorSize((prev) => safeClamp(Math.round((prev + delta) * 100) / 100, 1, 500));
  }, []);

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
    if (mode === 'chain') {
      setAnchorLabel('H1');
      setAnchorSize(50);
      setStepsUp(5);
      setStepsDown(5);
      setRatio(1.618);
      setRounding('exact');
      onNotify('Reset chain calculator to H1 = 50px (±5 steps, φ = 1.618).');
      return;
    }
    setBaseSize(16);
    setRatio(1.618);
    setStepOffsets({});
    setOverrides({});
    onNotify('Reset role hierarchy to φ = 1.618 (16px base).');
  }, [mode, onNotify]);

  const handleCopyValue = useCallback(
    async (text, label) => {
      try {
        await navigator.clipboard.writeText(text);
        onNotify(`Copied ${label}: ${text}`);
      } catch {
        onNotify(`${label}: ${text}`);
      }
    },
    [onNotify],
  );

  const exportCode = useMemo(() => {
    if (mode === 'chain') {
      if (exportFormat === 'json') {
        return JSON.stringify(
          {
            anchorLabel,
            anchorPx: anchorSize,
            ratio,
            stepsUp,
            stepsDown,
            chain: chainRows.map((row) => ({
              step: row.step,
              label: row.isAnchor ? `0 (${anchorLabel})` : row.label,
              formula: row.formula,
              px: row.value,
              rem: row.rem,
            })),
          },
          null,
          2,
        );
      }
      if (exportFormat === 'tailwind') {
        const entries = chainRows
          .map((row) => {
            const key = row.isAnchor
              ? anchorLabel.toLowerCase()
              : row.step > 0
                ? `phi-plus-${row.step}`
                : `phi-minus-${Math.abs(row.step)}`;
            return `  '${key}': '${row.rem}rem', // ${row.value}px (${row.formula})`;
          })
          .join('\n');
        return `// tailwind.config.js — ${anchorLabel} = ${anchorSize}px · Ratio ${ratio.toFixed(3)}\nfontSize: {\n${entries}\n},`;
      }
      const vars = chainRows
        .map((row) => {
          const name = row.isAnchor
            ? anchorLabel.toLowerCase()
            : row.step > 0
              ? `phi-p${row.step}`
              : `phi-m${Math.abs(row.step)}`;
          return `  --size-${name}: ${row.value}px; /* ${row.rem}rem · ${row.formula} */`;
        })
        .join('\n');
      return `:root {\n  /* Anchor: ${anchorLabel} = ${anchorSize}px · φ = ${ratio.toFixed(3)} */\n${vars}\n}`;
    }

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
        meta: {
          basePx: baseSize,
          ratio,
          fontDisplay: pairing.displayName,
          fontBody: pairing.bodyName,
        },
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
  }, [
    anchorLabel,
    anchorSize,
    baseSize,
    chainRows,
    exportFormat,
    mode,
    pairing.bodyName,
    pairing.displayName,
    ratio,
    scale,
    stepsDown,
    stepsUp,
  ]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(exportCode);
      onNotify(`Copied ${exportFormat.toUpperCase()} tokens!`);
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
          Give any size — like <strong>H1 = 50px</strong> — and generate the exact chained Golden
          Ratio values <strong>+5 times (× 1.618)</strong> and <strong>−5 times (÷ 1.618)</strong>{' '}
          with every step formula visible, or switch to the full role hierarchy editor.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="lab-tabs" role="tablist" aria-label="Font calculator mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'chain'}
          className={`chip ${mode === 'chain' ? 'is-active' : ''}`}
          style={{ border: 'none' }}
          onClick={() => setMode('chain')}
        >
          ±5 Chain Calculator (e.g. H1 = 50)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'roles'}
          className={`chip ${mode === 'roles' ? 'is-active' : ''}`}
          style={{ border: 'none' }}
          onClick={() => setMode('roles')}
        >
          Role Hierarchy Editor
        </button>
      </div>

      <div className="workbench-grid">
        {/* Left Control Rail */}
        <aside className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">
                {mode === 'chain' ? 'Anchor & Steps' : 'Base Size & Ratio'}
              </span>
              <button type="button" className="btn btn--sm" onClick={handleResetAll}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>

            <div className="panel__body controls-stack">
              {mode === 'chain' ? (
                <>
                  <div className="field">
                    <span className="field__label">Anchor Label</span>
                    <div className="chip-group">
                      {ANCHOR_LABELS.map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          className={`chip ${anchorLabel === lbl ? 'is-active' : ''}`}
                          onClick={() => setAnchorLabel(lbl)}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field">
                    <span className="field__label">
                      <span>{anchorLabel} Starting Value (px)</span>
                      <span>{(anchorSize / 16).toFixed(3)} rem</span>
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => handleAdjustAnchor(-1)}
                          aria-label="Decrease anchor value"
                        >
                          <Minus size={14} />
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="500"
                          step="1"
                          value={anchorSize}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) setAnchorSize(safeClamp(v, 1, 500));
                          }}
                          aria-label="Anchor font size in pixels"
                        />
                        <button
                          type="button"
                          onClick={() => handleAdjustAnchor(1)}
                          aria-label="Increase anchor value"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="chip-group">
                        {[32, 48, 50, 64].map((px) => (
                          <button
                            key={px}
                            type="button"
                            className={`chip ${anchorSize === px ? 'is-active' : ''}`}
                            onClick={() => setAnchorSize(px)}
                          >
                            {px}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="field">
                      <span className="field__label">Steps Up (+ ×φ)</span>
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => setStepsUp((n) => safeClamp(n - 1, 0, 10))}
                          aria-label="Decrease steps up"
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={stepsUp}
                          onChange={(e) => {
                            const v = parseInt(e.target.value, 10);
                            if (!Number.isNaN(v)) setStepsUp(safeClamp(v, 0, 10));
                          }}
                          aria-label="Number of positive steps"
                        />
                        <button
                          type="button"
                          onClick={() => setStepsUp((n) => safeClamp(n + 1, 0, 10))}
                          aria-label="Increase steps up"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="field">
                      <span className="field__label">Steps Down (− ÷φ)</span>
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => setStepsDown((n) => safeClamp(n - 1, 0, 10))}
                          aria-label="Decrease steps down"
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={stepsDown}
                          onChange={(e) => {
                            const v = parseInt(e.target.value, 10);
                            if (!Number.isNaN(v)) setStepsDown(safeClamp(v, 0, 10));
                          }}
                          aria-label="Number of negative steps"
                        />
                        <button
                          type="button"
                          onClick={() => setStepsDown((n) => safeClamp(n + 1, 0, 10))}
                          aria-label="Increase steps down"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="field">
                  <span className="field__label">
                    <span>Base Body Size</span>
                    <span>
                      {baseSize} px ({(baseSize / 16).toFixed(3)} rem)
                    </span>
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
              )}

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
                  ].map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      className={`chip ${rounding === rm.id ? 'is-active' : ''}`}
                      onClick={() => setRounding(rm.id)}
                    >
                      {rm.label}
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

        {/* Right Panel: ±N Chain Table OR Role Hierarchy */}
        {mode === 'chain' ? (
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">
                Iterative Chain · {anchorLabel} = {anchorSize}px (+{stepsUp} × {ratio.toFixed(3)} / −
                {stepsDown} ÷ {ratio.toFixed(3)})
              </span>
              <span className="badge badge--pass">{chainRows.length} values</span>
            </div>

            <div>
              {chainRows.map((row) => {
                const isUp = row.direction === 'up';
                const isAnchor = row.isAnchor;
                const badgeClass = isAnchor
                  ? 'badge--pass'
                  : isUp
                    ? 'badge--warn'
                    : '';
                const previewPx = Math.min(Math.max(row.value, 9), 72);

                return (
                  <div
                    key={row.step}
                    className="scale-row"
                    style={{
                      background: isAnchor ? 'var(--accent-soft)' : undefined,
                      borderLeft: isAnchor ? '3px solid var(--accent)' : '3px solid transparent',
                    }}
                  >
                    <div className="scale-row__meta">
                      <span
                        className="scale-row__name"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <span
                          className={`badge ${badgeClass}`}
                          style={
                            !isAnchor && !isUp
                              ? { background: 'var(--paper-sunk)', color: 'var(--ink-secondary)' }
                              : undefined
                          }
                        >
                          {isAnchor ? `0 · ${anchorLabel}` : row.label}
                        </span>
                      </span>
                      <span className="scale-row__tag" style={{ marginTop: '4px' }}>
                        {row.formula}
                      </span>
                    </div>

                    <div className="scale-row__controls">
                      <button
                        type="button"
                        className="btn btn--sm"
                        style={{ justifyContent: 'space-between', fontFamily: 'var(--font-mono)' }}
                        onClick={() => handleCopyValue(`${row.value}px`, row.label)}
                        title="Click to copy px value"
                      >
                        <strong>{row.value} px</strong>
                        <Copy size={12} />
                      </button>
                      <span className="scale-row__specs">{row.rem} rem</span>
                    </div>

                    <div
                      className="scale-row__specimen"
                      style={{
                        fontFamily: row.value >= 28 ? pairing.displayFamily : pairing.bodyFamily,
                        fontWeight: isAnchor ? 700 : row.value >= 28 ? pairing.displayWeight : 400,
                        fontSize: `${previewPx}px`,
                        lineHeight: 1.12,
                        color: isAnchor ? 'var(--accent)' : 'var(--ink)',
                      }}
                    >
                      {isAnchor
                        ? `${anchorLabel} — ${row.value}px`
                        : `Aa ${row.value}px${row.value > 72 ? ' (scaled preview)' : ''}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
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
        )}
      </div>
    </section>
  );
}
