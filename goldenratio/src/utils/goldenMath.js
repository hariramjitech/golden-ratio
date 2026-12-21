/**
 * Core mathematical constants and helpers for the Golden Ratio (φ).
 */

export const PHI = (1 + Math.sqrt(5)) / 2; // 1.618033988749895
export const INV_PHI = 1 / PHI; // 0.6180339887498949
export const PHI_COMPLEMENT = 1 - INV_PHI; // 0.3819660112501051
export const GOLDEN_ANGLE_DEG = 360 * (1 - INV_PHI); // 137.50776405003785°

/**
 * Computes how closely a given width/height ratio matches the Golden Ratio
 * (in either landscape φ:1 or portrait 1:φ orientation).
 *
 * @param {number} width
 * @param {number} height
 * @returns {{
 *   ratio: number,
 *   target: number,
 *   orientation: 'landscape' | 'portrait' | 'square',
 *   score: number,
 *   delta: number,
 *   idealWidth: number,
 *   idealHeight: number
 * }}
 */
export function evaluateGoldenRatio(width, height) {
  if (!width || !height || width <= 0 || height <= 0) {
    return {
      ratio: 1,
      target: PHI,
      orientation: 'square',
      score: 0,
      delta: Math.abs(1 - PHI),
      idealWidth: 0,
      idealHeight: 0,
    };
  }

  const ratio = width / height;
  const isLandscape = ratio >= 1;
  const target = isLandscape ? PHI : INV_PHI;
  const normalized = isLandscape ? ratio : 1 / ratio;
  const delta = Math.abs(normalized - PHI);
  const score = Math.max(0, Math.min(100, Math.round((1 - delta / PHI) * 1000) / 10));

  // Largest golden rectangle fitting inside (width x height)
  let idealWidth;
  let idealHeight;
  if (isLandscape) {
    if (width / height > PHI) {
      idealHeight = height;
      idealWidth = Math.round(height * PHI);
    } else {
      idealWidth = width;
      idealHeight = Math.round(width / PHI);
    }
  } else if (width / height < INV_PHI) {
    idealWidth = width;
    idealHeight = Math.round(width * PHI);
  } else {
    idealHeight = height;
    idealWidth = Math.round(height / PHI);
  }

  return {
    ratio,
    target,
    orientation: Math.abs(ratio - 1) < 0.03 ? 'square' : isLandscape ? 'landscape' : 'portrait',
    score,
    delta,
    idealWidth,
    idealHeight,
  };
}

/**
 * Formats a number to a fixed precision without trailing zeros when clean.
 */
export function roundToStep(value, mode = 'exact') {
  if (mode === 'whole') return Math.round(value);
  if (mode === 'half') return Math.round(value * 2) / 2;
  return Math.round(value * 100) / 100;
}

/**
 * Generates an iterative ±N Golden Ratio chain from any anchor value (e.g. H1 = 50px).
 * Each positive step multiplies the previous value by `ratio` (prev * φ);
 * each negative step divides the previous value by `ratio` (prev / φ).
 *
 * @param {number} anchorValue
 * @param {number} ratio
 * @param {number} stepsUp
 * @param {number} stepsDown
 * @param {'exact' | 'half' | 'whole'} rounding
 */
export function calculateGoldenChain(
  anchorValue,
  ratio = PHI,
  stepsUp = 5,
  stepsDown = 5,
  rounding = 'exact',
) {
  const safeAnchor = Number.isFinite(anchorValue) && anchorValue > 0 ? anchorValue : 50;
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : PHI;
  const upCount = Math.max(0, Math.min(10, Math.round(stepsUp)));
  const downCount = Math.max(0, Math.min(10, Math.round(stepsDown)));

  const positiveSteps = [];
  let currentUp = safeAnchor;
  for (let i = 1; i <= upCount; i += 1) {
    const prevRaw = currentUp;
    currentUp = currentUp * safeRatio;
    const rounded = roundToStep(currentUp, rounding);
    positiveSteps.push({
      step: i,
      label: `+${i}`,
      value: rounded,
      rawValue: currentUp,
      rem: Math.round((rounded / 16) * 1000) / 1000,
      formula: `${roundToStep(prevRaw, 'exact')} × ${safeRatio.toFixed(3)}`,
      isAnchor: false,
      direction: 'up',
    });
  }

  const anchorRow = {
    step: 0,
    label: '0 (Anchor)',
    value: roundToStep(safeAnchor, rounding),
    rawValue: safeAnchor,
    rem: Math.round((roundToStep(safeAnchor, rounding) / 16) * 1000) / 1000,
    formula: 'Given base value',
    isAnchor: true,
    direction: 'anchor',
  };

  const negativeSteps = [];
  let currentDown = safeAnchor;
  for (let i = 1; i <= downCount; i += 1) {
    const prevRaw = currentDown;
    currentDown = currentDown / safeRatio;
    const rounded = roundToStep(currentDown, rounding);
    negativeSteps.push({
      step: -i,
      label: `-${i}`,
      value: rounded,
      rawValue: currentDown,
      rem: Math.round((rounded / 16) * 1000) / 1000,
      formula: `${roundToStep(prevRaw, 'exact')} ÷ ${safeRatio.toFixed(3)}`,
      isAnchor: false,
      direction: 'down',
    });
  }

  // Ordered largest (+5) down to smallest (-5)
  return [...positiveSteps.reverse(), anchorRow, ...negativeSteps];
}

/**
 * Generates a typographic scale table around a base font size and ratio.
 *
 * @param {number} basePx
 * @param {number} ratio
 * @param {Array<{ id: string, label: string, tag: string, step: number, trackingBase: number }>} roles
 * @param {{ rounding?: 'exact' | 'half' | 'whole', overrides?: Record<string, number>, stepOffsets?: Record<string, number> }} options
 */
export function calculateTypeScale(basePx, ratio, roles, options = {}) {
  const { rounding = 'exact', overrides = {}, stepOffsets = {} } = options;

  return roles.map((role) => {
    const offset = stepOffsets[role.id] || 0;
    const effectiveStep = role.step + offset;
    const computedPx = basePx * Math.pow(ratio, effectiveStep);
    const isOverridden = typeof overrides[role.id] === 'number' && !Number.isNaN(overrides[role.id]);
    const finalPx = roundToStep(isOverridden ? overrides[role.id] : computedPx, rounding);
    const rem = Math.round((finalPx / 16) * 1000) / 1000;

    // Derive optically balanced line-height using Golden Ratio relationships:
    // Larger display headings tighten toward ~1.05-1.15; body sits around ~1.618.
    const lineHeight =
      finalPx >= 48
        ? 1.05
        : finalPx >= 32
          ? 1.15
          : finalPx >= 22
            ? 1.32
            : finalPx >= 15
              ? 1.618
              : 1.5;

    // Tighter tracking on display type, slight positive tracking on micro labels.
    const letterSpacingEm =
      finalPx >= 48 ? -0.03 : finalPx >= 28 ? -0.02 : finalPx <= 12 ? 0.04 : role.trackingBase;

    return {
      ...role,
      effectiveStep,
      computedPx: roundToStep(computedPx, 'exact'),
      sizePx: finalPx,
      sizeRem: rem,
      lineHeight: Math.round(lineHeight * 1000) / 1000,
      letterSpacingEm,
      isOverridden,
      offset,
    };
  });
}

/**
 * Generates an SVG path string for a true-proportion Golden Spiral
 * inscribed inside a rectangle of width × height.
 *
 * Uses quarter-circle arcs matching the Fibonacci / Golden rectangle subdivision.
 */
export function buildGoldenSpiralPath(width, height, iterations = 9) {
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;
  let d = '';
  const squares = [];

  for (let i = 0; i < iterations; i += 1) {
    const dir = i % 4; // 0: left, 1: top, 2: right, 3: bottom
    let r;
    if (dir === 0) {
      r = Math.min(h, w);
      if (r >= w - 0.5) r = w * INV_PHI;
      squares.push({ x, y, size: r, dir });
      if (i === 0) d += `M ${x} ${y + Math.min(r, h)} `;
      d += `A ${r} ${r} 0 0 1 ${x + r} ${y} `;
      x += r;
      w -= r;
    } else if (dir === 1) {
      r = Math.min(w, h);
      if (r >= h - 0.5) r = h * INV_PHI;
      squares.push({ x, y, size: r, dir });
      d += `A ${r} ${r} 0 0 1 ${x + w} ${y + r} `;
      y += r;
      h -= r;
    } else if (dir === 2) {
      r = Math.min(h, w);
      if (r >= w - 0.5) r = w * INV_PHI;
      const sx = x + w - r;
      squares.push({ x: sx, y, size: r, dir });
      d += `A ${r} ${r} 0 0 1 ${sx} ${y + h} `;
      w -= r;
    } else {
      r = Math.min(w, h);
      if (r >= h - 0.5) r = h * INV_PHI;
      const sy = y + h - r;
      squares.push({ x, y: sy, size: r, dir });
      d += `A ${r} ${r} 0 0 1 ${x} ${sy} `;
      h -= r;
    }
    if (w < 1 || h < 1) break;
  }

  // Focal eye point approx at the end of remaining rect
  const eyeX = x + w / 2;
  const eyeY = y + h / 2;

  return { d: d.trim(), squares, eyeX, eyeY };
}

/**
 * Generates golden subdivision lines (Phi Grid: 38.2% and 61.8% splits).
 */
export function getPhiGridLines(width, height) {
  return {
    v1: width * PHI_COMPLEMENT,
    v2: width * INV_PHI,
    h1: height * PHI_COMPLEMENT,
    h2: height * INV_PHI,
  };
}
