/**
 * Visual guide explaining how to compose and photograph subjects
 * using the Golden Ratio (φ ≈ 1.618).
 */

const TIPS = [
  {
    id: 'phi-lines',
    title: '1. Horizon on the 38.2% Line',
    text: 'Place the horizon slightly lower or higher than Rule of Thirds (at 38.2% or 61.8% height) for calmer, cinematic tension.',
    svg: (
      <svg viewBox="0 0 162 100" className="guide-card__svg" aria-hidden="true">
        <rect x="0" y="0" width="162" height="62" fill="#e5d7be" />
        <rect x="0" y="62" width="162" height="38" fill="#1f4e46" fillOpacity="0.82" />
        <line x1="0" y1="61.8" x2="162" y2="61.8" stroke="#b84a27" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="100" cy="38.2" r="9" fill="#b84a27" fillOpacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'spiral-eye',
    title: '2. Anchor Your Subject at the Eye',
    text: 'Position faces, lighthouses, or flowers at the tight inner curl of the Fibonacci spiral so the viewer’s eye travels naturally through the frame.',
    svg: (
      <svg viewBox="0 0 162 100" className="guide-card__svg" aria-hidden="true">
        <path
          d="M0 100 A100 100 0 0 1 100 0 A62 62 0 0 1 162 62 A38 38 0 0 1 124 100 A24 24 0 0 1 100 76 A14 14 0 0 1 114 62"
          fill="none"
          stroke="#926f34"
          strokeWidth="2"
        />
        <circle cx="114" cy="62" r="6" fill="#b84a27" />
        <circle cx="114" cy="62" r="11" fill="none" stroke="#b84a27" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    id: 'breathing-space',
    title: '3. 61.8% Negative Space Split',
    text: 'Keep the active subject inside the 38.2% counter-field and let open sky, wall, or shadow fill the 61.8% majority to convey elegance.',
    svg: (
      <svg viewBox="0 0 162 100" className="guide-card__svg" aria-hidden="true">
        <rect x="0" y="0" width="100" height="100" fill="#efe9dd" />
        <rect x="100" y="0" width="62" height="100" fill="#181615" fillOpacity="0.9" />
        <line x1="100" y1="0" x2="100" y2="100" stroke="#b84a27" strokeWidth="1.5" />
        <text x="50" y="53" textAnchor="middle" fill="#6e675e" fontSize="9" fontFamily="monospace">
          61.8%
        </text>
        <text x="131" y="53" textAnchor="middle" fill="#f6f3ec" fontSize="9" fontFamily="monospace">
          38.2%
        </text>
      </svg>
    ),
  },
  {
    id: 'camera-crop',
    title: '4. Shoot Wide, Crop to 1.618:1',
    text: 'Most phone & DSLR cameras shoot 4:3 (1.333) or 3:2 (1.500). Leave slight breathing room around edges so you can crop cleanly to 1.618:1.',
    svg: (
      <svg viewBox="0 0 162 100" className="guide-card__svg" aria-hidden="true">
        <rect x="14" y="6" width="134" height="88" fill="none" stroke="#6e675e" strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="14" y="15" width="134" height="70" fill="#b84a27" fillOpacity="0.14" stroke="#b84a27" strokeWidth="1.8" />
        <text x="81" y="53" textAnchor="middle" fill="#b84a27" fontSize="9" fontFamily="monospace" fontWeight="600">
          1.618 : 1 CROP
        </text>
      </svg>
    ),
  },
];

export default function PhotoGuide() {
  return (
    <section aria-label="How to compose photographs in the Golden Ratio">
      <div
        style={{
          marginTop: '34px',
          paddingTop: '24px',
          borderTop: '1px solid var(--rule)',
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 500 }}>
          How to Capture in the Golden Ratio
        </h2>
        <span className="plate-eyebrow" style={{ marginBottom: 0 }}>
          FIELD COMPOSITION GUIDE
        </span>
      </div>

      <div className="guide-grid">
        {TIPS.map((tip) => (
          <article key={tip.id} className="guide-card">
            {tip.svg}
            <h3 className="guide-card__title">{tip.title}</h3>
            <p className="guide-card__text">{tip.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
