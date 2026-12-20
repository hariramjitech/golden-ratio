/**
 * Musical & mathematical modular type scale ratios and default typography roles.
 */

export const SCALE_RATIO_PRESETS = [
  { id: 'minor-third', name: 'Minor Third', value: 1.2, note: 'Dense UI & dashboards' },
  { id: 'major-third', name: 'Major Third', value: 1.25, note: 'Balanced web apps' },
  { id: 'perfect-fourth', name: 'Perfect Fourth', value: 1.333, note: 'Editorial blogs' },
  { id: 'silver', name: 'Silver Ratio', value: 1.414, note: 'ISO paper harmony' },
  { id: 'perfect-fifth', name: 'Perfect Fifth', value: 1.5, note: 'Strong contrast' },
  { id: 'golden', name: 'Golden Ratio (φ)', value: 1.618, note: 'Iconic display scale' },
];

export const TYPE_ROLES = [
  {
    id: 'display',
    label: 'Display / Hero',
    tag: 'h1.display',
    step: 3,
    trackingBase: -0.03,
    sample: 'Form follows proportion.',
  },
  {
    id: 'h1',
    label: 'Heading 1',
    tag: 'h1',
    step: 2,
    trackingBase: -0.025,
    sample: 'Harmonic Scale Systems',
  },
  {
    id: 'h2',
    label: 'Heading 2',
    tag: 'h2',
    step: 1.5,
    trackingBase: -0.015,
    sample: 'Designing with deliberate rhythm',
  },
  {
    id: 'h3',
    label: 'Heading 3',
    tag: 'h3',
    step: 1,
    trackingBase: -0.01,
    sample: 'Subdividing space by φ',
  },
  {
    id: 'subtitle',
    label: 'Subtitle / Lead',
    tag: 'p.lead',
    step: 0.5,
    trackingBase: -0.005,
    sample: 'A mathematical interval linking headlines directly to reading copy.',
  },
  {
    id: 'body',
    label: 'Body Copy',
    tag: 'p',
    step: 0,
    trackingBase: 0,
    sample:
      'When every typographic size descends from a single ratio, pages feel composed without arbitrary guesswork.',
  },
  {
    id: 'small',
    label: 'Small / Meta',
    tag: 'small',
    step: -0.5,
    trackingBase: 0.01,
    sample: 'Plate 02 — Ratio interval verified against reading measure.',
  },
  {
    id: 'caption',
    label: 'Caption / Micro',
    tag: 'span.cap',
    step: -1,
    trackingBase: 0.03,
    sample: 'FIG. 1.618 · MODULAR SCALE',
  },
];
