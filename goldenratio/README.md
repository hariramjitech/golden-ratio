# PHI Atelier — Golden Ratio Design Workbench

An interactive, client-side design workbench built around the **Golden Ratio (`φ ≈ 1.618034`)** with zero login, zero tracking, and zero server uploads.

## Included Instruments

1. **Image Ratio Checker (`01 / Image Lab`)**
   - Upload any local image or explore built-in procedural sample studies.
   - Toggle **Golden Spiral**, **Phi Grid (38.2% / 61.8%)**, **Rule of Thirds**, **Baroque Diagonals**, or **All Guides**.
   - Rotate corner anchors, flip X/Y, adjust opacity & line color.
   - Measure exact closeness to `φ`, frame a centered `1.618:1` or `1:1.618` crop box, and export the cropped PNG locally.
   - Visual field guide on how to photograph with the Golden Ratio.

2. **Font Size Calculator (`02 / Type Scale`)**
   - Enter any base font size (`px`) with **`−` / `+`** step controls.
   - Adjust the scale multiplier (default `φ = 1.618`) with presets, slider, and **`−` / `+`** controls.
   - Automatically calculates `Display`, `H1`, `H2`, `H3`, `Subtitle`, `Body`, `Small`, and `Caption` with optically tuned `line-height` and `letter-spacing`.
   - Per-role **`−` / `+`** step nudge, direct manual `px` override, inline editable specimens, and one-click export to **CSS Variables**, **Tailwind Config**, or **JSON**.

3. **Poster Design Studio (`03 / Poster Studio`)**
   - Compose posters using Golden Ratio aspect presets (`1:1.618`, `1.618:1`, `ISO A-Series`, `4:5`, `1:1`).
   - Switch between 4 architectural layouts (`Swiss Grid`, `Spiral Focal`, `61.8 / 38.2 Split`, `Editorial Monument`).
   - Customize copy, colors, font pairings, margins, and scale factor with a live toggleable Golden Grid overlay.
   - Export crisp **2× PNG** posters rendered purely via HTML5 Canvas.

4. **Color & Design Lab (`04 / Design Lab`)**
   - **Color Correlation**: Golden Angle (`137.5°` phyllotaxis), Complementary, Split-Complementary, Analogous, Triadic, and Monochromatic harmony generator with interactive color wheel and `61.8% / 23.6% / 14.6%` weighting bar.
   - **WCAG 2.1 Contrast Checker**: Real-time contrast ratio, AA/AAA grades, live preview card, and one-click **Auto-Fix AA / AAA**.
   - **Font Styles & Pairings**: Curated SIL Open Font License pairings with live specimen text, tracking, and line-height controls.

## Architecture

```
src/
├── components/
│   ├── design-lab/DesignLab.jsx
│   ├── image-lab/{ImageLab,PhotoGuide}.jsx
│   ├── layout/{Header,Footer}.jsx
│   ├── overview/OverviewSection.jsx
│   ├── poster-studio/PosterStudio.jsx
│   ├── shared/{GoldenOverlaySvg,Toast}.jsx
│   └── type-scale/TypeScaleLab.jsx
├── constants/{fontPairings,posterThemes,ratioPresets}.js
├── styles/tokens.css
└── utils/{colorMath,goldenMath,posterCanvas,sampleArtwork}.js
```

## Development

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run oxlint
npm run build    # Build production bundle into dist/
npm run preview  # Preview production bundle locally
```

## Open-Source & Legal Hygiene

- **Dependencies**: `react`, `react-dom`, `lucide-react` (ISC), `vite` (MIT), `oxlint` (MIT).
- **Fonts**: All fonts loaded from Google Fonts are licensed under the **SIL Open Font License (OFL)**.
- **Artwork**: Sample images inside the Image Lab are 100% original procedural HTML5 Canvas graphics generated on demand — no stock photography or third-party copyrighted media.
- **Privacy**: All image processing, crop exports, poster rendering, and contrast calculations run strictly in the user's browser.
