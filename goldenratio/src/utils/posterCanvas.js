/**
 * Pure HTML5 Canvas renderer for crisp high-resolution Poster PNG exports.
 * Mirrors the live preview layout mathematically using Golden Ratio subdivisions.
 */

import { INV_PHI, PHI_COMPLEMENT } from './goldenMath.js';

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/);
  const lines = [];
  let line = '';

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

export async function exportPosterPng({
  aspect,
  layout,
  theme,
  pairing,
  content,
  scaleFactor,
  marginPct,
}) {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if browser blocks font readiness check
    }
  }

  const exportScale = 2;
  const w = aspect.width * exportScale;
  const h = aspect.height * exportScale;
  const pad = Math.round((marginPct / 100) * Math.min(w, h));
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Base background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative architecture based on layout archetype
  if (layout === 'asymmetric-split') {
    ctx.fillStyle = theme.accent;
    ctx.fillRect(0, h * INV_PHI, w, h * PHI_COMPLEMENT);
  } else if (layout === 'spiral-focal') {
    const cx = w * INV_PHI;
    const cy = h * PHI_COMPLEMENT;
    const radius = Math.min(w, h) * 0.24;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  } else if (layout === 'swiss-grid') {
    ctx.strokeStyle = theme.ink;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, h * PHI_COMPLEMENT);
    ctx.lineTo(w - pad, h * PHI_COMPLEMENT);
    ctx.moveTo(pad, h * INV_PHI);
    ctx.lineTo(w - pad, h * INV_PHI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (layout === 'monument') {
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad * 0.7, pad * 0.7, w - pad * 1.4, h - pad * 1.4);
  }

  const isSplit = layout === 'asymmetric-split';
  const isCentered = layout === 'monument';
  const textAlign = isCentered ? 'center' : 'left';
  const textX = isCentered ? w / 2 : pad;
  ctx.textAlign = textAlign;
  ctx.textBaseline = 'top';

  // Kicker
  const kickerSize = Math.round(22 * scaleFactor * (exportScale / 1.4));
  ctx.fillStyle = isSplit ? theme.accent : theme.accent;
  ctx.font = `600 ${kickerSize}px ${pairing.monoFamily}`;
  ctx.fillText((content.kicker || '').toUpperCase(), textX, pad);

  // Accent badge / circle top-right for non-centered layouts
  if (!isCentered && layout === 'swiss-grid') {
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(w - pad - 22, pad + 14, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Headline
  const headSize = Math.round(Math.min(w, h) * 0.115 * scaleFactor);
  ctx.fillStyle = theme.ink;
  ctx.font = `${pairing.displayWeight} ${headSize}px ${pairing.displayFamily}`;
  const headLines = wrapText(ctx, content.headline, innerW);
  const headY = isCentered
    ? h * 0.24
    : layout === 'spiral-focal'
      ? h * 0.56
      : pad + kickerSize * 2.4;

  headLines.slice(0, 4).forEach((line, idx) => {
    ctx.fillText(line, textX, headY + idx * headSize * 1.04);
  });

  // Subtitle
  const subSize = Math.round(headSize / 2.25);
  const subY = isSplit
    ? h * INV_PHI + pad * 0.55
    : headY + Math.min(headLines.length, 4) * headSize * 1.08 + 26;
  ctx.fillStyle = isSplit ? '#FAF8F5' : theme.muted;
  ctx.font = `500 ${subSize}px ${pairing.bodyFamily}`;
  const subLines = wrapText(ctx, content.subtitle, innerW * (isCentered ? 0.85 : 0.92));
  subLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, textX, subY + idx * subSize * 1.38);
  });

  // Body
  const bodySize = Math.max(18, Math.round(subSize / 1.48));
  const bodyY = isSplit
    ? subY + subLines.length * subSize * 1.45 + 18
    : h - pad - Math.max(130, innerH * 0.18);
  ctx.fillStyle = isSplit ? 'rgba(250,248,245,0.88)' : theme.ink;
  ctx.globalAlpha = isSplit ? 1 : 0.82;
  ctx.font = `400 ${bodySize}px ${pairing.bodyFamily}`;
  const bodyLines = wrapText(ctx, content.body, innerW * (isCentered ? 0.78 : 0.88));
  bodyLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, textX, bodyY + idx * bodySize * 1.55);
  });
  ctx.globalAlpha = 1;

  // Footer rule & metadata
  const footY = h - pad - 24;
  ctx.font = `500 ${Math.round(bodySize * 0.78)}px ${pairing.monoFamily}`;
  ctx.fillStyle = isSplit ? '#FAF8F5' : theme.muted;
  if (isCentered) {
    ctx.textAlign = 'center';
    ctx.fillText(`${content.metaLeft}   ·   ${content.metaRight}`, w / 2, footY);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(content.metaLeft, pad, footY);
    ctx.textAlign = 'right';
    ctx.fillText(content.metaRight, w - pad, footY);
  }

  return canvas.toDataURL('image/png');
}
