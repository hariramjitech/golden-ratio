import { useCallback, useMemo, useState } from 'react';
import { Copy, Lightbulb, Minus, Plus, RotateCcw } from 'lucide-react';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import { SCALE_RATIO_PRESETS, TYPE_ROLES } from '../../constants/ratioPresets';
import { calculateGoldenChain, calculateTypeScale, PHI } from '../../utils/goldenMath';
import { clamp } from '../../utils/colorMath';

const ANCHOR_LABELS = ['H1', 'Body', 'H2', 'Display', 'Custom'];

const QUICK_TABLE_ROLES = [
  { key: 'small', label: 'Small text', power: -2 },
  { key: 'caption', label: 'Caption', power: -1 },
  { key: 'body', label: 'Body', power: 0 },
  { key: 'h4', label: 'H4', power: 1 },
  { key: 'h3', label: 'H3', power: 2 },
  { key: 'h2', label: 'H2', power: 3 },
  { key: 'h1', label: 'H1', power: 4 },
];

export default function TypeScaleLab({ onNotify }) {
  const [mode, setMode] = useState('chain');

  // Shared ratio / rounding / font pairing
  const [ratio, setRatio] = useState(1.618);
  const [rounding, setRounding] = useState('whole');
  const [pairingId, setPairingId] = useState(FONT_PAIRINGS[0].id);
  const [exportFormat, setExportFormat] = useState('css');

  // Chained ±N calculator state (e.g. H1 = 50px, +5 up / -5 down)
  const [anchorLabel, setAnchorLabel] = useState('H1');
  const [anchorSize, setAnchorSize] = useState(50);
  const [stepsUp, setStepsUp] = useState(5);
  const [stepsDown, setStepsDown] = useState(5);

  // Quick Body-base reference table (inspired by classic web scale: 24px -> 9, 15, 24, 39, 63, 102, 165)
  const [baseSize, setBaseSize] = useState(24);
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

  const quickTableRows = useMemo(
    () =>
      QUICK_TABLE_ROLES.map((item) => {
        const raw = baseSize * Math.pow(ratio, item.power);
        const px = Math.round(raw);
        return {
          ...item,
          px,
          rem: Math.round((px / 16) * 100) / 100,
          isBase: item.power === 0,
        };
      }),
    [baseSize, ratio],
  );

  const scale = useMemo(
    () => calculateTypeScale(baseSize, ratio, TYPE_ROLES, { rounding, overrides, stepOffsets }),
    [baseSize, ratio, rounding, overrides, stepOffsets],
  );

  const handleAdjustAnchor = useCallback((delta) => {
    setAnchorSize((prev) => clamp(Math.round((prev + delta) * 100) / 100, 1, 500));
  }, []);

  const handleAdjustBase = useCallback((delta) => {
    setBaseSize((prev) => clamp(Math.round((prev + delta) * 10) / 10, 10, 48));
  }, []);

  const handleAdjustRatio = useCallback((delta) => {
    setRatio((prev) => clamp(Math.round((prev + delta) * 1000) / 1000, 1.05, 2.0));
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
      [roleId]: clamp(parsed, 8, 180),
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
    setBaseSize(24);
    setRatio(1.618);
    setStepOffsets({});
    setOverrides({});
    onNotify('Reset scale to Body = 24px (φ = 1.618).');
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
    if (mode === 'quick') {
      const vars = quickTableRows
        .map((r) => `  --font-${r.key}: ${r.px}px; /* ${r.rem}rem */`)
        .join('\n');
      return `:root {\n  /* Base Body: ${baseSize}px · Ratio: ${ratio.toFixed(3)} */\n${vars}\n}`;
    }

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
  }, [
    anchorLabel,
    anchorSize,
    baseSize,
    chainRows,
    exportFormat,
    mode,
    pairing.bodyName,
    pairing.displayName,
    quickTableRows,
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
  const recH4 = Math.round(baseSize * ratio);
  const recH3 = Math.round(baseSize * ratio * ratio);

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
          Calculate clean Golden Ratio font hierarchies in one click. Start from any{' '}
          <strong>H1 (e.g. 50px)</strong> to get <strong>+5 / −5</strong> chained values, or use the
          classic <strong>Body-base table</strong> (e.g. 24px → 9, 15, 24, 39, 63, 102, 165).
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
          ±5 Chain (H1 = 50px)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quick'}
          className={`chip ${mode === 'quick' ? 'is-active' : ''}`}
          style={{ border: 'none' }}
          onClick={() => setMode('quick')}
        >
          Quick Element Table (24px)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'roles'}
          className={`chip ${mode === 'roles' ? 'is-active' : ''}`}
          style={{ border: 'none' }}
          onClick={() => setMode('roles')}
        >
          Live Specimen Editor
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
                            if (!Number.isNaN(v)) setAnchorSize(clamp(v, 1, 500));
                          }}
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
                        {[24, 36, 50, 64].map((px) => (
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
                          onClick={() => setStepsUp((n) => clamp(n - 1, 0, 10))}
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
                            if (!Number.isNaN(v)) setStepsUp(clamp(v, 0, 10));
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setStepsUp((n) => clamp(n + 1, 0, 10))}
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
                          onClick={() => setStepsDown((n) => clamp(n - 1, 0, 10))}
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
                            if (!Number.isNaN(v)) setStepsDown(clamp(v, 0, 10));
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setStepsDown((n) => clamp(n + 1, 0, 10))}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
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
                        max="48"
                        step="1"
                        value={baseSize}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isNaN(v)) setBaseSize(clamp(v, 10, 48));
                        }}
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
                      {[16, 18, 20, 24].map((px) => (
                        <button
                          key={px}
                          type="button"
                          className={`chip ${baseSize === px ? 'is-active' : ''}`}
                          onClick={() => setBaseSize(px)}
                        >
                          {px}px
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
                        if (!Number.isNaN(v)) setRatio(clamp(v, 1.05, 2.0));
                      }}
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

              {mode !== 'quick' && (
                <div className="field">
                  <span className="field__label">Rounding Mode</span>
                  <div className="chip-group">
                    {[
                      { id: 'exact', label: 'Exact (0.01)' },
                      { id: 'half', label: 'Half px' },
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
              )}

              <div className="field">
                <label className="field__label" htmlFor="type-pairing-select">
                  Preview Font Pairing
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
              <span className="panel__title">Export CSS / Tokens</span>
              <button type="button" className="btn btn--sm btn--primary" onClick={handleCopyCode}>
                <Copy size={12} /> Copy
              </button>
            </div>
            <div className="panel__body controls-stack">
              {mode !== 'quick' && (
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
              )}
              <pre className="code-block">
                <code>{exportCode}</code>
              </pre>
            </div>
          </div>
        </aside>

        {/* Right Panel */}
        <div className="controls-stack">
          {mode === 'quick' && (
            <>
              <div className="panel">
                <div className="panel__head">
                  <span className="panel__title">
                    Base font size: {baseSize} px · Golden Ratio ({ratio.toFixed(3)})
                  </span>
                  <span className="badge badge--pass">Quick Scale</span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>Element</th>
                        <th>Formula Step</th>
                        <th style={{ textAlign: 'right' }}>Font size</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quickTableRows.map((row) => (
                        <tr key={row.key} className={row.isBase ? 'is-anchor-row' : ''}>
                          <td>
                            <strong style={{ fontWeight: row.isBase ? 700 : 500 }}>
                              {row.label}
                            </strong>
                            {row.isBase && (
                              <span
                                className="badge badge--pass"
                                style={{ marginLeft: '8px', fontSize: '10px' }}
                              >
                                Base
                              </span>
                            )}
                          </td>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--ink-muted)' }}>
                            {row.power === 0
                              ? 'Given base size'
                              : row.power > 0
                                ? `× ${ratio.toFixed(3)} (${row.power}×)`
                                : `÷ ${ratio.toFixed(3)} (${Math.abs(row.power)}×)`}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn btn--sm"
                              style={{ fontFamily: 'var(--font-mono)' }}
                              onClick={() => handleCopyValue(`${row.px}px`, row.label)}
                            >
                              {row.px} px
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="info-callout">
                <div className="info-callout__title">
                  <Lightbulb size={16} color="var(--accent)" />
                  <span>Formula &amp; Practical Recommendation</span>
                </div>
                <ul className="info-callout__list">
                  <li>
                    <strong>Going up:</strong> multiply by <code>{ratio.toFixed(3)}</code>.
                  </li>
                  <li>
                    <strong>Going down:</strong> divide by <code>{ratio.toFixed(3)}</code>.
                  </li>
                </ul>
                <p className="info-callout__note">
                  <strong>My recommendation:</strong> You don&apos;t have to follow the Golden Ratio
                  strictly. For practical website typography, use <strong>{baseSize} px</strong>{' '}
                  body text, <strong>{recH4} px</strong> headings, and <strong>{recH3} px</strong>{' '}
                  main headings, adjusting freely for readability on smaller screens.
                </p>
              </div>
            </>
          )}

          {mode === 'chain' && (
            <>
              <div className="panel">
                <div className="panel__head">
                  <span className="panel__title">
                    Iterative Chain · {anchorLabel} = {anchorSize}px (+{stepsUp} × {ratio.toFixed(3)}{' '}
                    / −{stepsDown} ÷ {ratio.toFixed(3)})
                  </span>
                  <span className="badge badge--pass">{chainRows.length} values</span>
                </div>

                <div>
                  {chainRows.map((row) => {
                    const isUp = row.direction === 'up';
                    const isAnchor = row.isAnchor;
                    const badgeClass = isAnchor ? 'badge--pass' : isUp ? 'badge--warn' : '';
                    const previewPx = Math.min(Math.max(row.value, 10), 68);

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
                          <span className="scale-row__name">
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
                            : `Aa ${row.value}px${row.value > 68 ? ' (scaled)' : ''}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="info-callout">
                <div className="info-callout__title">
                  <Lightbulb size={16} color="var(--accent)" />
                  <span>Formula</span>
                </div>
                <ul className="info-callout__list">
                  <li>
                    <strong>Going up (+1 to +{stepsUp}):</strong> multiply the previous answer by{' '}
                    <code>{ratio.toFixed(3)}</code>.
                  </li>
                  <li>
                    <strong>Going down (−1 to −{stepsDown}):</strong> divide the previous answer by{' '}
                    <code>{ratio.toFixed(3)}</code>.
                  </li>
                </ul>
                <p className="info-callout__note">
                  <strong>Practical tip:</strong> Extreme values (like +4/+5 above 200px or −5 below
                  10px) are mathematical references. For readable web UIs, keep body copy between{' '}
                  <strong>15–24 px</strong> and clamp hero headlines nicely with CSS{' '}
                  <code>clamp()</code>.
                </p>
              </div>
            </>
          )}

          {mode === 'roles' && (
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
                          fontSize: `${Math.min(row.sizePx, 74)}px`,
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
      </div>
    </section>
  );
}
