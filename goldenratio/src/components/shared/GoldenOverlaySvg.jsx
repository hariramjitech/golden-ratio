import { useMemo } from 'react';
import { buildGoldenSpiralPath, getPhiGridLines } from '../../utils/goldenMath';

/**
 * Reusable parametric Golden Ratio SVG overlay.
 * Supports: 'spiral' | 'phi-grid' | 'thirds' | 'diagonals' | 'all'
 * Supports rotation (0, 90, 180, 270) and horizontal/vertical flipping.
 */
export default function GoldenOverlaySvg({
  width = 1618,
  height = 1000,
  mode = 'spiral',
  color = '#F4D078',
  opacity = 0.85,
  strokeWidth = 2.4,
  flipX = false,
  flipY = false,
  className = '',
  showFocalDot = true,
}) {
  const safeW = Math.max(10, Math.round(width));
  const safeH = Math.max(10, Math.round(height));

  const spiral = useMemo(() => buildGoldenSpiralPath(safeW, safeH, 9), [safeW, safeH]);
  const phiGrid = useMemo(() => getPhiGridLines(safeW, safeH), [safeW, safeH]);

  const showSpiral = mode === 'spiral' || mode === 'all';
  const showPhi = mode === 'phi-grid' || mode === 'all';
  const showThirds = mode === 'thirds';
  const showDiag = mode === 'diagonals' || mode === 'all';

  const transformParts = [];
  if (flipX) transformParts.push(`translate(${safeW}, 0) scale(-1, 1)`);
  if (flipY) transformParts.push(`translate(0, ${safeH}) scale(1, -1)`);
  const transform = transformParts.length ? transformParts.join(' ') : undefined;

  return (
    <svg
      viewBox={`0 0 ${safeW} ${safeH}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
    >
      <g transform={transform}>
        {/* Outer frame */}
        <rect
          x="1"
          y="1"
          width={safeW - 2}
          height={safeH - 2}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 0.7}
          vectorEffect="non-scaling-stroke"
          strokeOpacity="0.45"
        />

        {/* Golden Ratio Phi Grid (38.2% / 61.8%) */}
        {showPhi && (
          <g stroke={color} strokeWidth={strokeWidth * 0.75} strokeDasharray="6 6" strokeOpacity="0.85">
            <line x1={phiGrid.v1} y1={0} x2={phiGrid.v1} y2={safeH} vectorEffect="non-scaling-stroke" />
            <line x1={phiGrid.v2} y1={0} x2={phiGrid.v2} y2={safeH} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={phiGrid.h1} x2={safeW} y2={phiGrid.h1} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={phiGrid.h2} x2={safeW} y2={phiGrid.h2} vectorEffect="non-scaling-stroke" />
            {showFocalDot && (
              <>
                <circle cx={phiGrid.v1} cy={phiGrid.h1} r={strokeWidth * 2.2} fill={color} stroke="none" />
                <circle cx={phiGrid.v2} cy={phiGrid.h1} r={strokeWidth * 2.2} fill={color} stroke="none" />
                <circle cx={phiGrid.v1} cy={phiGrid.h2} r={strokeWidth * 2.2} fill={color} stroke="none" />
                <circle cx={phiGrid.v2} cy={phiGrid.h2} r={strokeWidth * 2.2} fill={color} stroke="none" />
              </>
            )}
          </g>
        )}

        {/* Rule of Thirds (33.3% / 66.7%) */}
        {showThirds && (
          <g stroke={color} strokeWidth={strokeWidth * 0.85} strokeOpacity="0.9">
            <line x1={safeW / 3} y1={0} x2={safeW / 3} y2={safeH} vectorEffect="non-scaling-stroke" />
            <line x1={(safeW * 2) / 3} y1={0} x2={(safeW * 2) / 3} y2={safeH} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={safeH / 3} x2={safeW} y2={safeH / 3} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={(safeH * 2) / 3} x2={safeW} y2={(safeH * 2) / 3} vectorEffect="non-scaling-stroke" />
          </g>
        )}

        {/* Baroque & Reciprocal Diagonals */}
        {showDiag && (
          <g stroke={color} strokeWidth={strokeWidth * 0.55} strokeOpacity="0.6">
            <line x1={0} y1={safeH} x2={safeW} y2={0} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={0} x2={safeW} y2={safeH} vectorEffect="non-scaling-stroke" />
            <line x1={0} y1={0} x2={phiGrid.v1} y2={safeH} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
            <line x1={safeW} y1={safeH} x2={phiGrid.v2} y2={0} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          </g>
        )}

        {/* Golden Spiral & Subdivision Rectangles */}
        {showSpiral && (
          <g>
            {spiral.squares.map((sq, idx) => (
              <rect
                key={idx}
                x={sq.x}
                y={sq.y}
                width={sq.size}
                height={sq.size}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth * 0.45}
                strokeOpacity="0.5"
              />
            ))}
            <path
              d={spiral.d}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth * 1.35}
              strokeLinecap="round"
            />
            {showFocalDot && (
              <circle
                cx={spiral.eyeX}
                cy={spiral.eyeY}
                r={strokeWidth * 3.2}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth * 0.9}
              />
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
