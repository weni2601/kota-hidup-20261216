// differences-96.js — how the 96 differences are planted.
// 12 locations x 8 differences. Eight visible kinds, never a subtle shadow:
// hilang (gone), tambah (appears), warna (bold recolour), teks (sign text),
// jam (clock hour), lampu (lit/unlit), ukuran (size), geser (moved),
// arah (facing flipped). Deterministic per seed; centres stay >= 66 px apart
// so every click target is fair.

import { LOCATIONS, DIFFS_PER_LEVEL } from './levels-12-locations.js';
import { rngFor, shuffled } from './rng-seed.js';

export const DIFF_KINDS = ['hilang', 'tambah', 'warna', 'teks', 'jam', 'lampu', 'ukuran', 'geser', 'arah'];
export const CLICK_RADIUS = 36;
const MIN_CENTRE_GAP = 66;
const BOLD_SWAPS = {
  '#e74c3c': '#2471a3', '#2471a3': '#e74c3c', '#229954': '#e91e63', '#e91e63': '#229954',
  '#f39c12': '#8e44ad', '#8e44ad': '#f39c12', '#117864': '#ca6f1e', '#ca6f1e': '#117864',
  '#c0392b': '#1a7f64', '#1a5276': '#d35400', '#922b21': '#2471a3', '#5d6d7e': '#e67e22',
  '#f1c40f': '#8e44ad', '#e67e22': '#2471a3', '#2e86c1': '#e74c3c', '#a9713f': '#2471a3',
  '#8a5a2b': '#922b21', '#935116': '#117864', '#7e5109': '#922b21', '#4a235a': '#ca6f1e',
  '#1b2631': '#c0392b', '#641e16': '#117864', '#f5b7b1': '#2471a3', '#616a6b': '#e67e22',
  '#2c3e50': '#e67e22',
};
const SIGN_SWAPS = [
  ['3', '5'], ['2', '7'], ['5', '9'], ['07', '12'], ['15RB', '12RB'], ['45RB', '38RB'],
  ['KELUAR', 'MASUK'], ['BACA', 'ANAK'], ['PAGI', 'SORE'], ['MINI', 'BESAR'],
  ['JAYA', 'MAJU'], ['MAK IYAH', 'BU TINI'], ['KOTA', 'BARU'], ['FESTIVAL', 'PASAR RAYA'],
  ['LUMBUNG', 'GUDANG'], ['PANTAI', 'DANAU'], ['DERMAGA', 'PELABUHAN'], ['PERON', 'JALUR'],
  ['SOTO', 'BAKSO'], ['OLI', 'BAN'], ['RUANG', 'SUDUT'], ['KEBUN', 'TAMAN'],
  ['WARUNG', 'KEDAI'], ['STASIUN', 'TERMINAL'], ['BENGKEL', 'GARASI'], ['PASAR', 'TOKO'],
];

function kindsFor(prop) {
  if (prop.kind === 'sign') return ['teks', 'warna', 'geser'];
  if (prop.kind === 'clock') return ['jam', 'ukuran'];
  if (prop.kind === 'lamp' || prop.kind === 'lantern' || prop.kind === 'window') return ['lampu', 'hilang'];
  if (prop.kind === 'person' || prop.kind === 'cat' || prop.kind === 'bird' || prop.kind === 'boat' || prop.kind === 'bike') {
    return ['arah', 'warna', 'hilang'];
  }
  return ['hilang', 'warna', 'ukuran', 'geser'];
}

function swapSignText(label) {
  for (const [a, b] of SIGN_SWAPS) {
    if (label.includes(a)) return label.replace(a, b);
  }
  return label + '!';
}

function cloneProp(p) { return Object.assign({}, p); }

// Build one level: returns { location, leftProps, rightProps, diffs }
// diffs: [{ id, kind, x, y, propIndex }] in panel coordinates.
export function buildLevel(seedText, levelIndex) {
  const location = LOCATIONS[levelIndex % LOCATIONS.length];
  const rng = rngFor(seedText, 'level-' + location.id);
  const order = shuffled(rng, location.props.map((_, i) => i));
  const chosen = [];
  const centres = [];
  const farEnough = (x, y) => centres.every(([cx, cy]) => Math.hypot(cx - x, cy - y) >= MIN_CENTRE_GAP);

  // One "tambah" (appears only on the right) in every level.
  const spare = location.spares[Math.floor(rng() * location.spares.length)];
  chosen.push({ kind: 'tambah', propIndex: -1, spare });
  centres.push([spare.x, spare.y]);

  for (const idx of order) {
    if (chosen.length >= DIFFS_PER_LEVEL) break;
    const prop = location.props[idx];
    if (!farEnough(prop.x, prop.y)) continue;
    const options = kindsFor(prop);
    const kind = options[Math.floor(rng() * options.length)];
    chosen.push({ kind, propIndex: idx });
    centres.push([prop.x, prop.y]);
  }
  // Extremely defensive: top up ignoring the gap (should never trigger).
  for (const idx of order) {
    if (chosen.length >= DIFFS_PER_LEVEL) break;
    if (chosen.some((c) => c.propIndex === idx)) continue;
    chosen.push({ kind: 'warna', propIndex: idx });
  }

  const leftProps = location.props.map(cloneProp);
  const rightProps = location.props.map(cloneProp);
  const diffs = [];
  chosen.forEach((choice, n) => {
    if (choice.kind === 'tambah') {
      const extra = cloneProp(choice.spare);
      rightProps.push(extra);
      diffs.push({ id: n, kind: 'tambah', x: extra.x, y: extra.y, propIndex: rightProps.length - 1 });
      return;
    }
    const target = rightProps[choice.propIndex];
    const origin = location.props[choice.propIndex];
    let cx = origin.x, cy = origin.y;
    if (choice.kind === 'hilang') target.hidden = true;
    else if (choice.kind === 'warna') target.c = BOLD_SWAPS[origin.c] || '#e91e63';
    else if (choice.kind === 'teks') target.label = swapSignText(origin.label);
    else if (choice.kind === 'jam') target.hour = ((origin.hour || 7) + 3) % 12;
    else if (choice.kind === 'lampu') target.lit = false;
    else if (choice.kind === 'ukuran') target.s = origin.s * 1.45;
    else if (choice.kind === 'arah') target.flip = -1;
    else if (choice.kind === 'geser') {
      const dx = origin.x < 298 ? 52 : -52;
      target.x = origin.x + dx;
      cx = origin.x + dx / 2;
    }
    diffs.push({ id: n, kind: choice.kind, x: cx, y: cy, propIndex: choice.propIndex });
  });

  return { location, leftProps, rightProps, diffs };
}

export function buildCampaign(seedText) {
  return LOCATIONS.map((_, i) => buildLevel(seedText, i));
}

export function totalPlannedDifferences() {
  return LOCATIONS.length * DIFFS_PER_LEVEL;
}
