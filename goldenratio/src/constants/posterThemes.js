/**
 * Original poster color palettes and aspect presets grounded in architectural ratios.
 */

export const POSTER_ASPECTS = [
  { id: 'golden-portrait', label: 'Golden Portrait', ratioLabel: '1 : 1.618', width: 618, height: 1000 },
  { id: 'golden-landscape', label: 'Golden Landscape', ratioLabel: '1.618 : 1', width: 1000, height: 618 },
  { id: 'iso-a', label: 'ISO A-Series', ratioLabel: '1 : 1.414', width: 707, height: 1000 },
  { id: 'social-portrait', label: 'Social Portrait', ratioLabel: '4 : 5', width: 800, height: 1000 },
  { id: 'square', label: 'Square Print', ratioLabel: '1 : 1', width: 900, height: 900 },
];

export const POSTER_LAYOUTS = [
  { id: 'swiss-grid', name: 'Swiss Grid', desc: 'Crisp hairline rows at 38.2% & 61.8%' },
  { id: 'spiral-focal', name: 'Spiral Focal', desc: 'Anchor graphic at the Golden Spiral eye' },
  { id: 'asymmetric-split', name: '61.8 / 38.2 Split', desc: 'Two-field architectural color division' },
  { id: 'monument', name: 'Editorial Monument', desc: 'Centered classical monograph hierarchy' },
];

export const POSTER_THEMES = [
  {
    id: 'vellum-vermilion',
    name: 'Archival Vellum',
    bg: '#F4EFE4',
    ink: '#181615',
    accent: '#B84A27',
    muted: '#5D564E',
  },
  {
    id: 'obsidian-brass',
    name: 'Obsidian & Brass',
    bg: '#161513',
    ink: '#F6F2E9',
    accent: '#C99B4E',
    muted: '#A8A095',
  },
  {
    id: 'blueprint-chalk',
    name: 'Deep Blueprint',
    bg: '#143632',
    ink: '#F2EEE5',
    accent: '#E07A5F',
    muted: '#9AB8B3',
  },
  {
    id: 'cobalt-ivory',
    name: 'International Cobalt',
    bg: '#1E3A8A',
    ink: '#FAF8F5',
    accent: '#F59E0B',
    muted: '#BFDBFE',
  },
  {
    id: 'sage-charcoal',
    name: 'Botanical Sage',
    bg: '#E3E7DD',
    ink: '#1C231D',
    accent: '#3F6248',
    muted: '#536055',
  },
  {
    id: 'crimson-bone',
    name: 'Kunsthalle Red',
    bg: '#9E2A2B',
    ink: '#F8F4EC',
    accent: '#E9C46A',
    muted: '#E8C5C5',
  },
];
