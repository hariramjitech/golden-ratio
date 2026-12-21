# PHI Atelier — Golden Ratio Design Workbench

An interactive, client-side design workbench built around the **Golden Ratio (`φ ≈ 1.618034`)** with zero login, zero tracking, and zero server uploads.

## Included Instruments

1. **Font Size Calculator (`01 / Type Scale`)**
   - Enter any starting font size (`px`) you already know with **`−` / `+`** step controls.
   - Generate `+N` larger (`× ratio`) and `−N` smaller (`÷ ratio`) sizes around your anchor value (default `φ = 1.618`).
   - Presets, exact / `0.5px` / whole-px rounding, live preview font pairings, per-step copy, and one-click CSS Variables export.

2. **Image Ratio Checker (`02 / Images`)**
   - Upload any local image or explore built-in procedural sample studies.
   - Toggle **Golden Spiral**, **Phi Grid (38.2% / 61.8%)**, **Rule of Thirds**, **Baroque Diagonals**, or **All Guides**.
   - Mirror/cycle focal corner anchors, adjust opacity & line color.
   - Measure closeness to `φ`, frame a centered `1.618:1` or `1:1.618` crop box, and export the cropped PNG locally.
   - Visual field guide on composing photography with the Golden Ratio.

3. **Fonts & Transparent PNG Maker (`03 / Fonts`)**
   - Browse the live **1,700+ Fontsource catalog** (cached per session, with **158 curated offline fallback fonts**).
   - Filter by DaFont-style tags (`Tall / Long`, `Wide`, `Gothic / Blackletter`, `Glitch / Horror`, `Graffiti / Brush`, `Script / Callig`, `Retro / Groovy`, `Techno / Sci-Fi`, `Pixel`, `Editorial Serif`, etc.) and categories.
   - Apply **Clean**, **Outline**, **Shadow**, **Retro 3D**, **Glow**, or **Gradient** effects.
   - Copy CSS (`@import` + weights), **Copy PNG** straight into Canva (`Ctrl+V`), or download tightly-cropped high-res **Transparent PNG (No BG)**.

4. **Color Book, Harmony, Contrast & Pairings (`04 / Colors`)**
   - **Color Book (1,290 Swatches · 182 Fan Strips)**: Open-source fan-deck reference with HEX, RGB, approximate CMYK (`cmyk(C%, M%, Y%, K%)`), HSL, closest-HEX lookup, JSON/CSS exports, and downloadable swatch cards. *(Original open-source deck; not affiliated with Pantone® LLC.)*
   - **Color Harmony**: Golden Angle (`137.5°`), Complementary, Split-Complementary, Analogous, Triadic, and Monochromatic generator with interactive hue wheel and `61.8% / 23.6% / 14.6%` weighting bar.
   - **WCAG 2.1 Contrast Checker**: Live contrast ratio, AA/AAA grades, preview specimen, validated HEX inputs, and one-click **Auto-Fix AA / AAA**.
   - **Pairings & Poster**: 26 scored font pairings with live-computed contrast scores, true aspect-ratio poster previews (`4:5`, `1:1`, `16:9`), quick palettes, weight-aware Google Fonts CSS export, and one-click handoff to Transparent PNG export.

## Architecture

```
src/
├── components/
│   ├── design-lab/
│   │   ├── DesignLab.jsx
│   │   ├── FontPairingPosterTab.jsx
│   │   ├── OpenFontsTab.jsx
│   │   └── SwatchBookTab.jsx
│   ├── image-lab/{ImageLab,PhotoGuide}.jsx
│   ├── layout/{Header,Footer}.jsx
│   ├── overview/OverviewSection.jsx
│   ├── shared/{GoldenOverlaySvg,InfoTip,Toast}.jsx
│   └── type-scale/TypeScaleLab.jsx
├── constants/{fontPairings,openFonts,ratioPresets,swatchBook}.js
├── styles/tokens.css
└── utils/{colorMath,goldenMath,sampleArtwork}.js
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
- **Fonts**: Fonts are loaded via Google Fonts / Fontsource under open-source licenses (SIL OFL / Apache 2.0).
- **Artwork**: Sample images inside the Image Lab are 100% original procedural HTML5 Canvas graphics generated on demand — no stock photography or third-party copyrighted media.
- **Privacy**: Image processing, crop exports, PNG text rendering, and contrast calculations run strictly in the user's browser.
