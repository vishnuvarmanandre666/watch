/* Shot list for the film.
   Each shot is a box in frame pixels [cx, cy, w, h], fitted into a screen
   region: 'hero' (centred), 'full' (whole exploded view) or 'part'. */
const whole    = { box: [965, 530, 760, 1040], at: 'hero' };
const open     = { box: [950, 490, 1880, 820], at: 'full' };
const crystal  = { box: [135, 500, 250, 570], at: 'part' };
const bezel    = { box: [300, 500, 390, 690], at: 'part' };
const dial     = { box: [575, 500, 300, 520], at: 'part' };
const movement = { box: [965, 505, 370, 550], at: 'part' };
const rotor    = { box: [1200, 505, 260, 440], at: 'part' };
const casing   = { box: [1420, 510, 440, 740], at: 'part' };
const back     = { box: [1720, 510, 300, 520], at: 'part' };

// [film position 0–1, frame number, shot]
export const KEYS = [
  [0.00, 1, whole], [0.06, 1, whole],
  [0.17, 42, whole], [0.29, 108, open], [0.32, 116, open],
  [0.36, 122, crystal], [0.40, 126, crystal],
  [0.435, 130, bezel], [0.475, 134, bezel],
  [0.51, 139, dial], [0.55, 143, dial],
  [0.585, 148, movement], [0.625, 153, movement],
  [0.66, 158, rotor], [0.70, 162, rotor],
  [0.735, 167, casing], [0.775, 171, casing],
  [0.81, 176, back], [0.845, 180, back],
  [0.89, 192, open], [0.92, 192, open],
  [0.985, 1, whole], [1.00, 1, whole],
];

export const CAPTIONS = [
  { from: -1, to: 0.07, kind: 'hero', level: 'h1', eyebrow: 'A study in layers', title: ['The Desert', 'Chronograph'], text: 'Carbon, cream and gold. Scroll to open it.' },
  { from: 0.09, to: 0.18, kind: 'aside-right', eyebrow: 'Turn', title: ['Light finds', 'every edge'] },
  { from: 0.24, to: 0.31, kind: 'foot', eyebrow: 'Unbound', title: ['One object,', 'many parts'], inline: true },
  { from: 0.345, to: 0.405, kind: 'part', eyebrow: '01 — Crystal', title: ['Clear', 'as absence'], inline: true, text: 'A domed glass disc, the only layer meant to go unseen.' },
  { from: 0.42, to: 0.48, kind: 'part', eyebrow: '02 — Bezel', title: ['Measured', 'speed'], inline: true, text: 'A marbled dark ring carrying a gilded tachymeter scale.' },
  { from: 0.495, to: 0.555, kind: 'part', eyebrow: '03 — Dial', title: ['Warm', 'as sand'], inline: true, text: 'Cream ground, three bronze registers and applied gold Eastern Arabic numerals.' },
  { from: 0.57, to: 0.63, kind: 'part', eyebrow: '04 — Movement', title: ['The', 'living core'], inline: true, text: 'Bridges, wheels and ruby bearings, stacked to keep and divide time.' },
  { from: 0.645, to: 0.705, kind: 'part', eyebrow: '05 — Rotor', title: ['Wound', 'by motion'], inline: true, text: 'A gilded half-moon that swings with the wrist.' },
  { from: 0.72, to: 0.78, kind: 'part', eyebrow: '06 — Case & crown', title: ['Forged', 'texture'], inline: true, text: 'A rippled dark case, flanked by a fluted crown and two pushers.' },
  { from: 0.795, to: 0.85, kind: 'part', eyebrow: '07 — Caseback', title: ['The', 'quiet side'], inline: true, text: 'Brushed steel that seals the whole assembly.' },
  { from: 0.875, to: 0.925, kind: 'foot', eyebrow: 'Anatomy', title: ['Nothing', 'is idle'], inline: true },
  { from: 0.975, to: 2, kind: 'hero', big: true, eyebrow: 'Whole again', title: ['Time,', 'reassembled.'] },
];
