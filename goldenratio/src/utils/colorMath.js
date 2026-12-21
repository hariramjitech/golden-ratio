/**
 * Pure color science utilities: HEX/RGB/HSL conversion, WCAG 2.1 relative luminance
 * & contrast calculation, and color harmony generators (including Golden Angle 137.5°).
 */

import { GOLDEN_ANGLE_DEG } from './goldenMath.js';

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function isValidHex(hex) {
  if (!hex || typeof hex !== 'string') return false;
  const cleaned = hex.replace('#', '').trim();
  return /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{6}$/.test(cleaned);
}

export function normalizeHex(hex) {
  if (!hex || typeof hex !== 'string') return '#000000';
  const cleaned = hex.replace('#', '').trim();
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return '#000000';
}

export function hexToRgb(hex) {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }) {
  const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h * 10) / 10,
    s: Math.round(s * 1000) / 10,
    l: Math.round(l * 1000) / 10,
  };
}

export function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToCmyk(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = ((1 - rn - k) / (1 - k)) * 100;
  const m = ((1 - gn - k) / (1 - k)) * 100;
  const y = ((1 - bn - k) / (1 - k)) * 100;
  return {
    c: Math.round(c),
    m: Math.round(m),
    y: Math.round(y),
    k: Math.round(k * 100),
  };
}

export function formatCmyk(hex) {
  const { c, m, y, k } = hexToCmyk(hex);
  return `${c} · ${m} · ${y} · ${k}`;
}

export function formatCmykCss(hex) {
  const { c, m, y, k } = hexToCmyk(hex);
  return `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`;
}

/**
 * WCAG 2.1 relative luminance.
 */
export function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * WCAG 2.1 contrast ratio between two HEX colors (1.0 to 21.0).
 */
export function getContrastRatio(hexA, hexB) {
  const l1 = getRelativeLuminance(hexA);
  const l2 = getRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/**
 * Returns WCAG AA/AAA compliance grades for a contrast ratio.
 */
export function evaluateWcag(ratio) {
  return {
    aaNormal: ratio >= 4.5,
    aaaNormal: ratio >= 7.0,
    aaLarge: ratio >= 3.0,
    aaaLarge: ratio >= 4.5,
    uiComponent: ratio >= 3.0,
    grade: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail',
  };
}

/**
 * Automatically adjusts foreground lightness to hit at least `targetRatio` against background.
 */
export function suggestAccessibleForeground(fgHex, bgHex, targetRatio = 4.5) {
  if (getContrastRatio(fgHex, bgHex) >= targetRatio) return normalizeHex(fgHex);

  const bgLum = getRelativeLuminance(bgHex);
  const hsl = hexToHsl(fgHex);
  const darken = bgLum > 0.45;

  for (let i = 1; i <= 100; i += 1) {
    const nextL = darken ? clamp(hsl.l - i, 0, 100) : clamp(hsl.l + i, 0, 100);
    const candidate = hslToHex({ h: hsl.h, s: hsl.s, l: nextL });
    if (getContrastRatio(candidate, bgHex) >= targetRatio) return candidate;
  }
  return darken ? '#111111' : '#FFFFFF';
}

/**
 * Returns a crisp legible text color (#181615 or #FCFBF7) for any swatch background.
 * When `enforceAA` is true and neither brand ink reaches 4.5:1 (mid-luminance colors),
 * falls back to pure #000000 or #FFFFFF (mathematically guaranteed ≥ 4.58:1).
 */
export function getReadableInk(bgHex, enforceAA = false) {
  const darkRatio = getContrastRatio('#181615', bgHex);
  const lightRatio = getContrastRatio('#FCFBF7', bgHex);
  const preferred = darkRatio >= lightRatio ? '#181615' : '#FCFBF7';
  const bestRatio = Math.max(darkRatio, lightRatio);
  if (!enforceAA || bestRatio >= 4.5) return preferred;
  return getContrastRatio('#000000', bgHex) >= getContrastRatio('#FFFFFF', bgHex)
    ? '#000000'
    : '#FFFFFF';
}

/**
 * Generates correlated color harmonies from a seed HEX color.
 */
export function generateHarmonyPalette(seedHex, mode = 'golden-angle') {
  const base = hexToHsl(seedHex);
  const make = (label, hOffset, s = base.s, l = base.l) => {
    const hsl = {
      h: Math.round(((base.h + hOffset) % 360 + 360) % 360),
      s: clamp(Math.round(s), 8, 96),
      l: clamp(Math.round(l), 10, 94),
    };
    return { label, hex: hslToHex(hsl), hsl };
  };

  switch (mode) {
    case 'golden-angle':
      return [
        make('Seed (0°)', 0, base.s, base.l),
        make('φ¹ (137.5°)', GOLDEN_ANGLE_DEG, base.s * 0.92, clamp(base.l + 6, 18, 86)),
        make('φ² (275°)', GOLDEN_ANGLE_DEG * 2, base.s * 0.85, clamp(base.l - 6, 16, 82)),
        make('φ³ (52.5°)', GOLDEN_ANGLE_DEG * 3, base.s * 0.78, clamp(base.l + 18, 28, 92)),
        make('φ⁴ (190°)', GOLDEN_ANGLE_DEG * 4, base.s * 0.7, clamp(base.l - 18, 12, 76)),
      ];
    case 'complementary':
      return [
        make('Primary', 0, base.s, base.l),
        make('Primary Tint', 0, base.s * 0.65, clamp(base.l + 28, 30, 92)),
        make('Primary Shade', 0, base.s * 0.9, clamp(base.l - 22, 12, 65)),
        make('Complement', 180, base.s, base.l),
        make('Comp. Tint', 180, base.s * 0.65, clamp(base.l + 26, 30, 92)),
      ];
    case 'split-complementary':
      return [
        make('Primary', 0, base.s, base.l),
        make('Split A (150°)', 150, base.s * 0.95, base.l),
        make('Split B (210°)', 210, base.s * 0.95, base.l),
        make('Light Ground', 0, base.s * 0.25, 92),
        make('Deep Anchor', 180, base.s * 0.45, 16),
      ];
    case 'analogous':
      return [
        make('-60°', -60, base.s * 0.9, base.l),
        make('-30°', -30, base.s * 0.95, base.l),
        make('Seed (0°)', 0, base.s, base.l),
        make('+30°', 30, base.s * 0.95, base.l),
        make('+60°', 60, base.s * 0.9, base.l),
      ];
    case 'triadic':
      return [
        make('Triad 1 (0°)', 0, base.s, base.l),
        make('Triad 2 (120°)', 120, base.s * 0.92, base.l),
        make('Triad 3 (240°)', 240, base.s * 0.92, base.l),
        make('Neutral Light', 0, 18, 93),
        make('Neutral Dark', 0, 20, 15),
      ];
    case 'monochromatic':
    default:
      return [
        make('Lightest', 0, base.s * 0.45, 92),
        make('Tint', 0, base.s * 0.72, 74),
        make('Seed', 0, base.s, base.l),
        make('Shade', 0, base.s * 0.95, clamp(base.l - 18, 18, 60)),
        make('Deepest', 0, base.s * 0.85, 14),
      ];
  }
}
