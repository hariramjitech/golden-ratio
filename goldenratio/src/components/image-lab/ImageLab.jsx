import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crop,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCw,
  Upload,
} from 'lucide-react';
import GoldenOverlaySvg from '../shared/GoldenOverlaySvg';
import PhotoGuide from './PhotoGuide';
import { evaluateGoldenRatio, INV_PHI, PHI } from '../../utils/goldenMath';
import { generateSampleArtwork, SAMPLE_IMAGES } from '../../utils/sampleArtwork';

const OVERLAY_MODES = [
  { id: 'spiral', label: 'Golden Spiral' },
  { id: 'phi-grid', label: 'Phi Grid' },
  { id: 'thirds', label: 'Thirds' },
  { id: 'diagonals', label: 'Diagonals' },
  { id: 'all', label: 'All Guides' },
];

const OVERLAY_COLORS = ['#F4D078', '#FFFFFF', '#FF6B4A', '#181615', '#4FD1C5'];

export default function ImageLab({ onNotify }) {
  const fileInputRef = useRef(null);
  const [activeSample, setActiveSample] = useState('horizon');
  const [imageSrc, setImageSrc] = useState(() => generateSampleArtwork('horizon'));
  const [imageName, setImageName] = useState('horizon-sample.png');
  const [dimensions, setDimensions] = useState({ width: 1618, height: 1000 });
  const [isDragging, setIsDragging] = useState(false);

  // Overlay settings
  const [overlayMode, setOverlayMode] = useState('spiral');
  const [overlayColor, setOverlayColor] = useState('#F4D078');
  const [opacity, setOpacity] = useState(0.9);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [showCropGuide, setShowCropGuide] = useState(false);
  const [cropOrientation, setCropOrientation] = useState('landscape');

  const analysis = useMemo(
    () => evaluateGoldenRatio(dimensions.width, dimensions.height),
    [dimensions.width, dimensions.height],
  );

  // Compute ideal centered Golden Ratio crop box in percentage coordinates
  const cropRect = useMemo(() => {
    const { width, height } = dimensions;
    if (!width || !height) return { left: 0, top: 0, width: 100, height: 100 };

    const targetRatio = cropOrientation === 'landscape' ? PHI : INV_PHI;
    const currentRatio = width / height;

    let boxW = 100;
    let boxH = 100;
    if (currentRatio > targetRatio) {
      boxW = (targetRatio / currentRatio) * 100;
    } else {
      boxH = (currentRatio / targetRatio) * 100;
    }

    return {
      left: (100 - boxW) / 2,
      top: (100 - boxH) / 2,
      width: boxW,
      height: boxH,
      pxW: Math.round((boxW / 100) * width),
      pxH: Math.round((boxH / 100) * height),
    };
  }, [dimensions, cropOrientation]);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  const handleLoadSample = useCallback((sampleId) => {
    setActiveSample(sampleId);
    setImageSrc(generateSampleArtwork(sampleId));
    setImageName(`${sampleId}-study.png`);
  }, []);

  const handleFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith('image/')) {
        onNotify('Please choose a valid image file (PNG, JPG, WebP).');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setActiveSample(null);
          setImageSrc(reader.result);
          setImageName(file.name);
          onNotify(`Loaded ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    },
    [onNotify],
  );

  const handleCycleCorner = useCallback(() => {
    // Mirrors horizontally/vertically to cycle the spiral focal eye through all 4 corners.
    if (!flipX && !flipY) {
      setFlipX(true);
    } else if (flipX && !flipY) {
      setFlipY(true);
    } else if (flipX && flipY) {
      setFlipX(false);
    } else {
      setFlipY(false);
    }
  }, [flipX, flipY]);

  const handleDownloadCropped = useCallback(() => {
    const img = new Image();
    img.onerror = () => {
      onNotify('Could not export crop from this image.');
    };
    img.onload = () => {
      const sx = (cropRect.left / 100) * img.naturalWidth;
      const sy = (cropRect.top / 100) * img.naturalHeight;
      const sw = (cropRect.width / 100) * img.naturalWidth;
      const sh = (cropRect.height / 100) * img.naturalHeight;

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(sw));
      canvas.height = Math.max(1, Math.round(sh));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      const link = document.createElement('a');
      const base = imageName.replace(/\.[^.]+$/, '');
      link.download = `${base}-golden-${cropOrientation}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotify(
        showCropGuide
          ? `Exported ${canvas.width}×${canvas.height} Golden crop!`
          : `Exported centered ${canvas.width}×${canvas.height} Golden crop!`,
      );
    };
    img.src = imageSrc;
  }, [cropOrientation, cropRect, imageName, imageSrc, onNotify, showCropGuide]);

  const scoreTone =
    analysis.score >= 92 ? 'badge--pass' : analysis.score >= 78 ? 'badge--warn' : 'badge--fail';

  return (
    <section aria-label="Image Golden Ratio Checker">
      <div className="plate-header">
        <div>
          <div className="plate-eyebrow">
            <span>02 · IMAGE CHECKER &amp; FRAMING</span>
          </div>
          <h1 className="plate-title">Image Golden Ratio Lab</h1>
        </div>
        <p className="plate-desc">
          Upload any photograph or test with our procedural studies. Overlay the Fibonacci spiral,
          measure closeness to 1.618:1, rotate corner anchors, and export a Golden-cropped PNG.
        </p>
      </div>

      <div className="workbench-grid">
        {/* Left Control Rail */}
        <aside className="controls-stack">
          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Source Image</span>
              <span className="plate-eyebrow" style={{ marginBottom: 0 }}>
                LOCAL ONLY
              </span>
            </div>
            <div className="panel__body controls-stack">
              <div
                className={`drop-zone ${isDragging ? 'is-dragging' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
              >
                <Upload size={18} style={{ margin: '0 auto 6px', color: 'var(--accent)' }} />
                <div style={{ fontSize: '13px', fontWeight: 600 }}>Drop image or click to upload</div>
                <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  PNG, JPG, WebP — never leaves your device
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    handleFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </div>

              <div className="field">
                <span className="field__label">Original Sample Studies</span>
                <div className="chip-group">
                  {SAMPLE_IMAGES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      aria-pressed={activeSample === sample.id}
                      className={`chip ${activeSample === sample.id ? 'is-active' : ''}`}
                      onClick={() => handleLoadSample(sample.id)}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Overlay Guide</span>
            </div>
            <div className="panel__body controls-stack">
              <div className="chip-group">
                {OVERLAY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={overlayMode === m.id}
                    className={`chip ${overlayMode === m.id ? 'is-active' : ''}`}
                    onClick={() => setOverlayMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="field">
                <span className="field__label">Spiral Orientation</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="btn btn--sm" onClick={handleCycleCorner}>
                    <RotateCw size={13} /> Cycle Corner
                  </button>
                  <button
                    type="button"
                    aria-pressed={flipX}
                    className={`btn btn--sm ${flipX ? 'is-active' : ''}`}
                    onClick={() => setFlipX((v) => !v)}
                    aria-label="Flip overlay horizontally"
                  >
                    <FlipHorizontal2 size={13} /> Flip X
                  </button>
                  <button
                    type="button"
                    aria-pressed={flipY}
                    className={`btn btn--sm ${flipY ? 'is-active' : ''}`}
                    onClick={() => setFlipY((v) => !v)}
                    aria-label="Flip overlay vertically"
                  >
                    <FlipVertical2 size={13} /> Flip Y
                  </button>
                </div>
              </div>

              <div className="field">
                <span className="field__label">
                  <span>Overlay Opacity</span>
                  <span>{Math.round(opacity * 100)}%</span>
                </span>
                <input
                  type="range"
                  min="0.15"
                  max="1"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <span className="field__label">Line Color</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {OVERLAY_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setOverlayColor(c)}
                      aria-label={`Set overlay color to ${c}`}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '3px',
                        background: c,
                        border:
                          overlayColor === c
                            ? '2px solid var(--accent)'
                            : '1px solid var(--rule-strong)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel__head">
              <span className="panel__title">Golden Ratio Crop</span>
            </div>
            <div className="panel__body controls-stack">
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  aria-pressed={showCropGuide}
                  className={`btn btn--sm ${showCropGuide ? 'is-active' : ''}`}
                  onClick={() => setShowCropGuide((v) => !v)}
                  style={{ flex: 1 }}
                >
                  <Crop size={14} /> {showCropGuide ? 'Hide Crop Box' : 'Show Crop Box'}
                </button>
              </div>

              <div className="chip-group">
                <button
                  type="button"
                  aria-pressed={cropOrientation === 'landscape'}
                  className={`chip ${cropOrientation === 'landscape' ? 'is-active' : ''}`}
                  onClick={() => setCropOrientation('landscape')}
                >
                  Landscape 1.618 : 1
                </button>
                <button
                  type="button"
                  aria-pressed={cropOrientation === 'portrait'}
                  className={`chip ${cropOrientation === 'portrait' ? 'is-active' : ''}`}
                  onClick={() => setCropOrientation('portrait')}
                >
                  Portrait 1 : 1.618
                </button>
              </div>

              <button type="button" className="btn btn--primary" onClick={handleDownloadCropped}>
                <Download size={14} />{' '}
                {showCropGuide ? 'Export Crop PNG' : 'Export Centered Crop'} ({cropRect.pxW}×{cropRect.pxH})
              </button>
            </div>
          </div>
        </aside>

        {/* Main Inspection Stage */}
        <div>
          <div className="image-stage">
            <div className="image-stage__frame">
              <img src={imageSrc} alt={imageName} className="image-stage__img" />

              {showCropGuide && (
                <div
                  className="image-stage__crop"
                  style={{
                    left: `${cropRect.left}%`,
                    top: `${cropRect.top}%`,
                    width: `${cropRect.width}%`,
                    height: `${cropRect.height}%`,
                  }}
                >
                  <GoldenOverlaySvg
                    width={cropRect.pxW}
                    height={cropRect.pxH}
                    mode={overlayMode}
                    color={overlayColor}
                    opacity={opacity}
                    flipX={flipX}
                    flipY={flipY}
                    strokeWidth={Math.max(1.8, Math.min(cropRect.pxW, cropRect.pxH) * 0.004)}
                    className="image-stage__overlay"
                  />
                </div>
              )}

              {!showCropGuide && (
                <GoldenOverlaySvg
                  width={dimensions.width}
                  height={dimensions.height}
                  mode={overlayMode}
                  color={overlayColor}
                  opacity={opacity}
                  flipX={flipX}
                  flipY={flipY}
                  strokeWidth={Math.max(2, Math.min(dimensions.width, dimensions.height) * 0.004)}
                  className="image-stage__overlay"
                />
              )}
            </div>
          </div>

          <div className="metrics-strip">
            <div className="metric-box">
              <div className="metric-box__label">Golden Match</div>
              <div
                className="metric-box__value"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <span>{analysis.score}%</span>
                <span className={`badge ${scoreTone}`}>
                  {analysis.score >= 92 ? 'Optimal' : analysis.score >= 78 ? 'Close' : 'Off-φ'}
                </span>
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-box__label">Current Ratio</div>
              <div className="metric-box__value">
                {analysis.ratio >= 1
                  ? `${analysis.ratio.toFixed(3)} : 1`
                  : `1 : ${(1 / analysis.ratio).toFixed(3)}`}
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-box__label">Dimensions</div>
              <div className="metric-box__value">
                {dimensions.width} × {dimensions.height}
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-box__label">Ideal φ Crop Inside</div>
              <div className="metric-box__value">
                {cropRect.pxW} × {cropRect.pxH}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PhotoGuide />
    </section>
  );
}
