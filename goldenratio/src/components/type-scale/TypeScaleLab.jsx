import { useCallback, useMemo, useState } from 'react';
import { Copy, Lightbulb, Minus, Plus, RotateCcw } from 'lucide-react';
import InfoTip from '../shared/InfoTip';
import { FONT_PAIRINGS } from '../../constants/fontPairings';
import { SCALE_RATIO_PRESETS } from '../../constants/ratioPresets';
import { calculateGoldenChain, PHI } from '../../utils/goldenMath';
import { clamp } from '../../utils/colorMath';

const STARTING_ROLES = ['H1', 'H2', 'H3', 'H4', 'Body', 'Subtitle', 'Caption'];

/**
 * Simple, single-screen Golden Ratio Font Size Calculator.
 * Enter the ONE font size you already know (e.g. H1 = 50px or Body = 24px),
 * and immediately get the +N larger (× φ) and −N smaller (÷ φ) sizes.
 */
export default function TypeScaleLab({ onNotify }) {
  const [anchorLabel, setAnchorLabel] = useState('H1');
  const [anchorSize, setAnchorSize] = useState(50);
  const [stepsUp, setStepsUp] = useState(5);
  const [stepsDown, setStepsDown] = useState(5);
  const [ratio, setRatio] = useState(1.618);
  const [rounding, setRounding] = useState('exact');
  const [pairingId, setPairingId] = useState(FONT_PAIRINGS[0].id);

  const pairing = useMemo(
    () => FONT_PAIRINGS.find((p) => p.id === pairingId) || FONT_PAIRINGS[0],
    [pairingId],
  );

  const chainRows = useMemo(
    () => calculateGoldenChain(anchorSize, ratio, stepsUp, stepsDown, rounding),
    [anchorSize, ratio, stepsUp, stepsDown, rounding],
  );

  const handleAdjustAnchor = useCallback((delta) => {
    setAnchorSize((prev) => clamp(Math.round((prev + delta) * 100) / 100, 1, 500));
  }, []);

  const handleAdjustRatio = useCallback((delta) => {
    setRatio((prev) => clamp(Math.round((prev + delta) * 1000) / 1000, 1.05, 2.0));
  }, []);

  const handleReset = useCallback(() => {
    setAnchorLabel('H1');
    setAnchorSize(50);
    setStepsUp(5);
    setStepsDown(5);
    setRatio(1.618);
    setRounding('exact');
    onNotify('Reset to H1 = 50px (±5 steps, φ = 1.618).');
  }, [onNotify]);

  const handleCopyText = useCallback(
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

  const cssSnippet = useMemo(() => {
    const lines = chainRows.map((row) => {
      const key = row.isAnchor
        ? anchorLabel.toLowerCase()
        : row.step > 0
          ? `plus-${row.step}`
          : `minus-${Math.abs(row.step)}`;
      return `  --font-${key}: ${row.value}px; /* ${row.rem}rem · ${row.formula} */`;
    });
    return `:root {\n  /* ${anchorLabel} = ${anchorSize}px · Ratio = ${ratio.toFixed(3)} */\n${lines.join('\n')}\n}`;
  }, [anchorLabel, anchorSize, chainRows, ratio]);

  // Helpful plain-English example using the user's current anchor
  const oneDown = chainRows.find((r) => r.step === -1);
  const oneUp = chainRows.find((r) => r.step === 1);

  return (
    <section aria-label="Golden Ratio Font Size Calculator">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>01 · TYPE SCALE</span>
          </div>
          <h1 className="plate-title">Font Size Calculator</h1>
        </div>
        <p className="plate-desc">
          Enter the <strong>one font size you already know</strong> (like <strong>H1 = 50px</strong>{' '}
          or <strong>Body = 24px</strong>). We calculate every larger (<code>× 1.618</code>) and
          smaller (<code>÷ 1.618</code>) size automatically — no guessing.
        </p>
      </div>

      <div className="workbench-grid">
        {/* Left: Clean, Minimal Controls */}
        <aside className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Your Starting Size</span>
              <button type="button" className="btn btn--sm" onClick={handleReset}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>

            <div className="panel__body controls-stack">
              {/* 1. Element Label */}
              <div className="field">
                <span className="field__label">
                  <span className="label-with-tip">
                    Which element do you know?
                    <InfoTip
                      label="About starting element"
                      text="Pick the label of the font size you already chose (for example H1 = 50px or Body = 24px). It only labels the center row so you stay organized."
                    />
                  </span>
                </span>
                <select
                  className="select"
                  value={anchorLabel}
                  onChange={(e) => setAnchorLabel(e.target.value)}
                  aria-label="Starting element name"
                >
                  {STARTING_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Size Input */}
              <div className="field">
                <span className="field__label">
                  <span className="label-with-tip">
                    {anchorLabel} size (px)
                    <InfoTip
                      label="About starting size"
                      text="Type your known font size in pixels. All positive steps (+1, +2...) multiply this size up by the ratio; negative steps (−1, −2...) divide it down."
                    />
                  </span>
                  <span>{(anchorSize / 16).toFixed(3)} rem</span>
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => handleAdjustAnchor(-1)}
                      aria-label="Decrease font size"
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
                      aria-label={`${anchorLabel} font size in pixels`}
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustAnchor(1)}
                      aria-label="Increase font size"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="chip-group">
                    {[16, 24, 36, 50].map((px) => (
                      <button
                        key={px}
                        type="button"
                        aria-pressed={anchorSize === px}
                        className={`chip ${anchorSize === px ? 'is-active' : ''}`}
                        onClick={() => setAnchorSize(px)}
                      >
                        {px}px
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Steps Up & Down */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="field">
                  <span className="field__label">
                    <span className="label-with-tip">
                      Steps +
                      <InfoTip
                        label="About positive steps"
                        text="How many larger sizes to calculate above your starting value (each step multiplies the previous answer by the ratio)."
                      />
                    </span>
                  </span>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => setStepsUp((n) => clamp(n - 1, 0, 10))}
                      aria-label="Fewer larger steps"
                    >
                      <Minus size={13} />
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={stepsUp}
                      aria-label="Number of larger steps"
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) setStepsUp(clamp(v, 0, 10));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setStepsUp((n) => clamp(n + 1, 0, 10))}
                      aria-label="More larger steps"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>

                <div className="field">
                  <span className="field__label">
                    <span className="label-with-tip">
                      Steps −
                      <InfoTip
                        label="About negative steps"
                        text="How many smaller sizes to calculate below your starting value (each step divides the previous answer by the ratio)."
                      />
                    </span>
                  </span>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => setStepsDown((n) => clamp(n - 1, 0, 10))}
                      aria-label="Fewer smaller steps"
                    >
                      <Minus size={13} />
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={stepsDown}
                      aria-label="Number of smaller steps"
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) setStepsDown(clamp(v, 0, 10));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setStepsDown((n) => clamp(n + 1, 0, 10))}
                      aria-label="More smaller steps"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Ratio */}
              <div className="field">
                <span className="field__label">
                  <span className="label-with-tip">
                    Ratio
                    <InfoTip
                      label="About scale ratio"
                      text="The multiplier between each step. 1.618 is the Golden Ratio (strong contrast). Try 1.25 or 1.333 if you want tighter, subtler steps for dashboards."
                    />
                  </span>
                  <span>{ratio.toFixed(3)}</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div className="stepper">
                    <button
                      type="button"
                      onClick={() => handleAdjustRatio(-0.025)}
                      aria-label="Decrease ratio"
                    >
                      <Minus size={13} />
                    </button>
                    <input
                      type="number"
                      min="1.05"
                      max="2.0"
                      step="0.005"
                      value={ratio}
                      aria-label="Scale multiplier ratio"
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) setRatio(clamp(v, 1.05, 2.0));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjustRatio(0.025)}
                      aria-label="Increase ratio"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Math.abs(ratio - PHI) < 0.005}
                    className={`chip ${Math.abs(ratio - PHI) < 0.005 ? 'is-active' : ''}`}
                    onClick={() => setRatio(1.618)}
                  >
                    Golden (1.618)
                  </button>
                </div>
                <select
                  className="select"
                  style={{ marginTop: '6px' }}
                  value={
                    SCALE_RATIO_PRESETS.find((p) => Math.abs(p.value - ratio) < 0.005)?.value || ''
                  }
                  onChange={(e) => {
                    if (e.target.value) setRatio(Number(e.target.value));
                  }}
                  aria-label="Preset ratios"
                >
                  <option value="">Choose a preset ratio…</option>
                  {SCALE_RATIO_PRESETS.map((p) => (
                    <option key={p.id} value={p.value}>
                      {p.name} ({p.value}) — {p.note}
                    </option>
                  ))}
                </select>
              </div>

              {/* 5. Rounding */}
              <div className="field">
                <span className="field__label">
                  <span className="label-with-tip">
                    Rounding
                    <InfoTip
                      label="About rounding"
                      text="Exact shows 2 decimals (like 30.9px). Whole px rounds cleanly to integers (31px) which is easier to type into Figma or CSS."
                    />
                  </span>
                </span>
                <div className="chip-group">
                  {[
                    { id: 'exact', label: 'Exact' },
                    { id: 'half', label: '0.5 px' },
                    { id: 'whole', label: 'Whole px' },
                  ].map((rm) => (
                    <button
                      key={rm.id}
                      type="button"
                      aria-pressed={rounding === rm.id}
                      className={`chip ${rounding === rm.id ? 'is-active' : ''}`}
                      onClick={() => setRounding(rm.id)}
                    >
                      {rm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 6. Preview Font */}
              <div className="field">
                <span className="field__label">
                  <span className="label-with-tip">
                    Preview Font
                    <InfoTip
                      label="About preview font"
                      text="Changes only the font used for the live preview column on the right so you can see how the scale feels in serif or sans-serif."
                    />
                  </span>
                </span>
                <select
                  className="select"
                  value={pairingId}
                  onChange={(e) => setPairingId(e.target.value)}
                  aria-label="Preview font"
                >
                  {FONT_PAIRINGS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} / {p.bodyName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Right: ONE Clean Results Table + Formula Box */}
        <div className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">
                {anchorLabel} = {anchorSize}px · +{stepsUp} up / −{stepsDown} down
              </span>
              <button
                type="button"
                className="btn btn--sm btn--primary"
                onClick={() => handleCopyText(cssSnippet, 'CSS Variables')}
              >
                <Copy size={12} /> Copy CSS
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="clean-table">
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Formula</th>
                    <th>Size</th>
                    <th>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {chainRows.map((row) => {
                    const isAnchor = row.isAnchor;
                    const isUp = row.direction === 'up';
                    const previewPx = Math.min(Math.max(row.value, 10), 56);

                    return (
                      <tr key={row.step} className={isAnchor ? 'is-anchor-row' : ''}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span
                            className={`badge ${isAnchor ? 'badge--pass' : isUp ? 'badge--warn' : ''}`}
                            style={
                              !isAnchor && !isUp
                                ? { background: 'var(--paper-sunk)', color: 'var(--ink-secondary)' }
                                : undefined
                            }
                          >
                            {isAnchor ? `0 · ${anchorLabel}` : row.label}
                          </span>
                        </td>

                        <td
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12px',
                            color: 'var(--ink-muted)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row.formula}
                        </td>

                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="btn btn--sm"
                            style={{ fontFamily: 'var(--font-mono)', gap: '6px' }}
                            onClick={() => handleCopyText(`${row.value}px`, row.label)}
                            title={`Click to copy ${row.value}px`}
                          >
                            <strong>{row.value} px</strong>
                            <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>
                              ({row.rem}rem)
                            </span>
                            <Copy size={11} />
                          </button>
                        </td>

                        <td
                          style={{
                            fontFamily: row.value >= 28 ? pairing.displayFamily : pairing.bodyFamily,
                            fontWeight: isAnchor ? 700 : 400,
                            fontSize: `${previewPx}px`,
                            lineHeight: 1.1,
                            color: isAnchor ? 'var(--accent)' : 'var(--ink)',
                            maxWidth: '280px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isAnchor ? `${anchorLabel} · ${row.value}px` : 'Aa Bb'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="info-callout">
            <div className="info-callout__title">
              <Lightbulb size={16} color="var(--accent)" />
              <span>How this works</span>
            </div>
            <ul className="info-callout__list">
              <li>
                <strong>Going up (+1, +2…):</strong> multiply the previous size by{' '}
                <code>{ratio.toFixed(3)}</code>
                {oneUp ? ` (e.g. ${anchorSize} × ${ratio.toFixed(3)} = ${oneUp.value}px).` : '.'}
              </li>
              <li>
                <strong>Going down (−1, −2…):</strong> divide the previous size by{' '}
                <code>{ratio.toFixed(3)}</code>
                {oneDown ? ` (e.g. ${anchorSize} ÷ ${ratio.toFixed(3)} = ${oneDown.value}px).` : '.'}
              </li>
            </ul>
            <p className="info-callout__note">
              <strong>Tip:</strong> You don&apos;t need to use every extreme step. Most real websites
              look best when body text stays around <strong>16–24 px</strong>, headings step up 1–2
              times, and tiny captions step down once.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
