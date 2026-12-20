/**
 * Generates 100% original procedural sample artwork as Data URLs.
 * Avoids any copyrighted stock photography or external network failures.
 */

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function generateSampleArtwork(id) {
  if (id === 'horizon') {
    const w = 1618;
    const h = 1000;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Warm sunset sky occupying top 61.8%
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.618);
    sky.addColorStop(0, '#1D3557');
    sky.addColorStop(0.55, '#C86B49');
    sky.addColorStop(1, '#F2C57C');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.618 + 2);

    // Sun resting right at the phi intersection (61.8%, 38.2%)
    const sunX = w * 0.618;
    const sunY = h * 0.382;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 260);
    sunGlow.addColorStop(0, 'rgba(255, 245, 214, 0.95)');
    sunGlow.addColorStop(0.35, 'rgba(246, 200, 118, 0.45)');
    sunGlow.addColorStop(1, 'rgba(246, 200, 118, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF7E0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
    ctx.fill();

    // Distant ridge silhouette
    ctx.fillStyle = '#4A3B47';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.618);
    ctx.lineTo(w * 0.18, h * 0.51);
    ctx.lineTo(w * 0.38, h * 0.57);
    ctx.lineTo(w * 0.54, h * 0.53);
    ctx.lineTo(w * 0.78, h * 0.59);
    ctx.lineTo(w, h * 0.49);
    ctx.lineTo(w, h * 0.618 + 4);
    ctx.closePath();
    ctx.fill();

    // Calm water occupying bottom 38.2%
    const sea = ctx.createLinearGradient(0, h * 0.618, 0, h);
    sea.addColorStop(0, '#2B4257');
    sea.addColorStop(1, '#101D29');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.618, w, h * 0.382);

    // Subtle shimmer under sun
    for (let i = 0; i < 24; i += 1) {
      const y = h * 0.63 + i * 14;
      const spread = 30 + i * 7;
      ctx.fillStyle = `rgba(247, 212, 136, ${Math.max(0.05, 0.38 - i * 0.015)})`;
      ctx.fillRect(sunX - spread / 2, y, spread, 3);
    }

    return canvas.toDataURL('image/png');
  }

  if (id === 'bauhaus-arch') {
    const w = 1000;
    const h = 1414;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#EFE9DD';
    ctx.fillRect(0, 0, w, h);

    // Deep arch anchor aligned with phi vertical
    ctx.fillStyle = '#1F4E46';
    ctx.fillRect(0, 0, w * 0.382, h);

    ctx.fillStyle = '#B84A27';
    ctx.beginPath();
    ctx.arc(w * 0.618, h * 0.382, w * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#181615';
    ctx.fillRect(w * 0.382, h * 0.618, w * 0.618, h * 0.382);

    ctx.fillStyle = '#D9B467';
    ctx.beginPath();
    ctx.arc(w * 0.382, h * 0.618, w * 0.19, Math.PI, Math.PI * 2);
    ctx.fill();

    // Subtle architectural grid lines
    ctx.strokeStyle = 'rgba(24, 22, 21, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.618, 0);
    ctx.lineTo(w * 0.618, h);
    ctx.moveTo(0, h * 0.382);
    ctx.lineTo(w, h * 0.382);
    ctx.stroke();

    return canvas.toDataURL('image/png');
  }

  // Default: botanical nautilus-inspired geometric still life (16:10)
  const w = 1600;
  const h = 1000;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#171C19';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.618;
  const cy = h * 0.382;

  // Phyllotaxis sunflower spiral dots at the golden angle (137.508°)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 420; i += 1) {
    const r = Math.sqrt(i) * 28;
    const theta = i * goldenAngle;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    const dotSize = 3 + (i / 420) * 14;
    const hue = 32 + (i / 420) * 18;
    const light = 78 - (i / 420) * 44;
    ctx.fillStyle = `hsl(${hue}, 58%, ${light}%)`;
    ctx.beginPath();
    ctx.arc(x, y, dotSize, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

export const SAMPLE_IMAGES = [
  { id: 'horizon', label: 'Horizon 1.618:1', desc: 'Sun at Phi focal point' },
  { id: 'phyllotaxis', label: 'Golden Angle 16:10', desc: 'Botanical 137.5° spiral' },
  { id: 'bauhaus-arch', label: 'Arch Study 1:1.414', desc: 'Architectural portrait' },
];
