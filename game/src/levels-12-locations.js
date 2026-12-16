// levels-12-locations.js — the 12 places of KOTA HIDUP.
// Each location has its own backdrop painter (painters-scenes.js), its own
// prop cast placed by hand, and two spare spots where an extra prop can
// appear only in the right-hand panel. Panel space is 596 x 490.

function P(kind, x, y, s, c, label) {
  return { kind, x, y, s: s || 1, c: c || '#e4572e', label: label || '', lit: true, flip: 1, hour: 7 };
}

export const PANEL_W = 596;
export const PANEL_H = 490;
export const DIFFS_PER_LEVEL = 8;

export const LOCATIONS = [
  {
    id: 'pelabuhan', name: 'Pelabuhan Fajar', stamp: '⚓', sky: ['#ffd9a0', '#ff9e7d'],
    props: [
      P('boat', 120, 330, 1.25, '#c0392b'), P('boat', 430, 355, 0.95, '#2471a3'),
      P('lamp', 70, 300, 1, '#f7dc6f'), P('lamp', 530, 295, 1, '#f7dc6f'),
      P('crate', 200, 425, 1, '#a9713f'), P('crate', 262, 430, 0.85, '#8a5a2b'),
      P('barrel', 340, 428, 1, '#5d6d7e'), P('flag', 300, 150, 1.1, '#e74c3c'),
      P('person', 165, 420, 1, '#2e86c1'), P('person', 470, 418, 1, '#ca6f1e'),
      P('sign', 300, 262, 1, '#fdfefe', 'DERMAGA 3'), P('bird', 150, 90, 1, '#2c3e50'),
      P('bird', 455, 70, 0.85, '#2c3e50'), P('cat', 390, 448, 1, '#f39c12'),
      P('lantern', 96, 205, 1, '#e67e22'), P('lantern', 505, 200, 1, '#e67e22'),
    ],
    spares: [P('barrel', 120, 448, 0.9, '#922b21'), P('crate', 500, 440, 0.9, '#a9713f')],
  },
  {
    id: 'warung', name: 'Dapur Warung', stamp: '🍜', sky: ['#fdebd0', '#f5cba7'],
    props: [
      P('sign', 298, 74, 1.15, '#fdfefe', 'WARUNG MAK IYAH'), P('clock', 92, 120, 1.1, '#7e5109'),
      P('window', 500, 125, 1.1, '#f9e79f'), P('pot', 150, 330, 1.2, '#616a6b'),
      P('pot', 300, 345, 1, '#922b21'), P('pot', 445, 332, 1.1, '#1a5276'),
      P('lantern', 205, 150, 1, '#e74c3c'), P('lantern', 395, 150, 1, '#e67e22'),
      P('person', 228, 420, 1, '#229954'), P('person', 375, 422, 1, '#8e44ad'),
      P('cat', 95, 448, 1, '#5d6d7e'), P('crate', 512, 438, 0.95, '#a9713f'),
      P('flower', 70, 300, 1, '#e91e63'), P('flower', 530, 300, 1, '#9b59b6'),
      P('sign', 298, 225, 0.9, '#fef9e7', 'SOTO 15RB'), P('umbrella', 470, 240, 0.9, '#2471a3'),
    ],
    spares: [P('pot', 88, 395, 0.9, '#117864'), P('crate', 300, 448, 0.85, '#a9713f')],
  },
  {
    id: 'taman', name: 'Taman Kota', stamp: '🌳', sky: ['#aed6f1', '#d6eaf8'],
    props: [
      P('tree', 95, 300, 1.35, '#229954'), P('tree', 500, 295, 1.25, '#1e8449'),
      P('tree', 300, 255, 1.05, '#27ae60'), P('bench', 185, 430, 1, '#935116'),
      P('bench', 415, 430, 1, '#935116'), P('lamp', 150, 360, 1, '#f7dc6f'),
      P('lamp', 450, 360, 1, '#f7dc6f'), P('person', 262, 425, 1, '#c0392b'),
      P('person', 345, 428, 0.9, '#2471a3'), P('cat', 300, 455, 1, '#f39c12'),
      P('kite', 180, 95, 1, '#e74c3c'), P('kite', 425, 80, 0.9, '#8e44ad'),
      P('flower', 70, 455, 1, '#e91e63'), P('flower', 530, 455, 1, '#f1c40f'),
      P('bird', 300, 70, 1, '#2c3e50'), P('balloon', 90, 150, 1, '#e91e63'),
    ],
    spares: [P('balloon', 512, 160, 0.95, '#2471a3'), P('flower', 300, 470, 0.9, '#e67e22')],
  },
  {
    id: 'stasiun', name: 'Stasiun Kereta', stamp: '🚂', sky: ['#f5b7b1', '#fadbd8'],
    props: [
      P('clock', 298, 105, 1.35, '#1b2631'), P('sign', 298, 185, 1.1, '#fdfefe', 'STASIUN KOTA'),
      P('lamp', 80, 320, 1.1, '#f7dc6f'), P('lamp', 516, 320, 1.1, '#f7dc6f'),
      P('person', 150, 425, 1, '#1a5276'), P('person', 240, 428, 0.95, '#922b21'),
      P('person', 450, 425, 1, '#117864'), P('crate', 345, 440, 1, '#a9713f'),
      P('crate', 398, 445, 0.85, '#8a5a2b'), P('sign', 120, 215, 0.9, '#fef9e7', 'PERON 2'),
      P('sign', 478, 215, 0.9, '#fef9e7', 'KELUAR'), P('cat', 520, 452, 1, '#5d6d7e'),
      P('flag', 90, 120, 1, '#e74c3c'), P('flag', 508, 120, 1, '#2471a3'),
      P('window', 180, 130, 1, '#f9e79f'), P('window', 418, 130, 1, '#f9e79f'),
    ],
    spares: [P('crate', 70, 448, 0.9, '#a9713f'), P('barrel', 300, 452, 0.9, '#5d6d7e')],
  },
  {
    id: 'bengkel', name: 'Bengkel Motor', stamp: '🔧', sky: ['#d5dbdb', '#eaeded'],
    props: [
      P('sign', 298, 70, 1.15, '#fdfefe', 'BENGKEL JAYA'), P('bike', 160, 390, 1.3, '#c0392b'),
      P('bike', 440, 395, 1.15, '#2471a3'), P('wheel', 300, 440, 1.1, '#2c3e50'),
      P('wheel', 92, 300, 0.95, '#2c3e50'), P('wheel', 505, 300, 0.95, '#2c3e50'),
      P('lamp', 200, 150, 1, '#f7dc6f'), P('lamp', 400, 150, 1, '#f7dc6f'),
      P('person', 300, 330, 1, '#ca6f1e'), P('crate', 95, 448, 0.95, '#a9713f'),
      P('barrel', 505, 445, 1, '#922b21'), P('clock', 298, 160, 1, '#7e5109'),
      P('cat', 215, 458, 1, '#f39c12'), P('flag', 90, 110, 0.95, '#229954'),
      P('sign', 470, 215, 0.85, '#fef9e7', 'OLI 45RB'), P('window', 130, 215, 1, '#f9e79f'),
    ],
    spares: [P('barrel', 395, 452, 0.9, '#1a5276'), P('crate', 300, 462, 0.8, '#a9713f')],
  },
  {
    id: 'pasar', name: 'Pasar Pagi', stamp: '🧺', sky: ['#fdebd0', '#fbeee6'],
    props: [
      P('awning', 130, 250, 1.3, '#e74c3c'), P('awning', 466, 250, 1.3, '#229954'),
      P('awning', 298, 215, 1.15, '#2471a3'), P('crate', 110, 420, 1.05, '#ca6f1e'),
      P('crate', 298, 425, 1.05, '#922b21'), P('crate', 488, 420, 1.05, '#1a5276'),
      P('person', 200, 430, 1, '#8e44ad'), P('person', 398, 430, 1, '#117864'),
      P('umbrella', 205, 300, 1, '#e91e63'), P('umbrella', 392, 300, 1, '#f39c12'),
      P('sign', 298, 92, 1.1, '#fdfefe', 'PASAR PAGI'), P('lantern', 90, 140, 1, '#e67e22'),
      P('lantern', 508, 140, 1, '#e74c3c'), P('cat', 298, 462, 1, '#5d6d7e'),
      P('flower', 70, 462, 1, '#e91e63'), P('flower', 528, 462, 1, '#9b59b6'),
    ],
    spares: [P('crate', 200, 462, 0.85, '#a9713f'), P('barrel', 400, 460, 0.85, '#5d6d7e')],
  },
  {
    id: 'perpus', name: 'Perpustakaan', stamp: '📚', sky: ['#e8daef', '#f4ecf7'],
    props: [
      P('clock', 298, 95, 1.25, '#4a235a'), P('window', 105, 150, 1.15, '#f9e79f'),
      P('window', 492, 150, 1.15, '#f9e79f'), P('lamp', 170, 330, 1, '#f7dc6f'),
      P('lamp', 428, 330, 1, '#f7dc6f'), P('person', 240, 425, 1, '#1a5276'),
      P('person', 360, 425, 1, '#922b21'), P('cat', 298, 455, 1, '#f39c12'),
      P('sign', 298, 185, 1, '#fdfefe', 'RUANG BACA'), P('flower', 80, 445, 1, '#e91e63'),
      P('flower', 518, 445, 1, '#e67e22'), P('book', 150, 440, 1.1, '#c0392b'),
      P('book', 452, 440, 1.1, '#2471a3'), P('book', 298, 330, 0.95, '#229954'),
      P('lantern', 205, 150, 0.95, '#e67e22'), P('lantern', 392, 150, 0.95, '#e74c3c'),
    ],
    spares: [P('book', 95, 350, 0.95, '#8e44ad'), P('book', 505, 350, 0.95, '#ca6f1e')],
  },
  {
    id: 'pantai', name: 'Pantai Mercusuar', stamp: '🗼', sky: ['#aed6f1', '#fdebd0'],
    props: [
      P('boat', 150, 320, 1.1, '#e67e22'), P('umbrella', 300, 400, 1.25, '#e74c3c'),
      P('umbrella', 470, 415, 1.05, '#2471a3'), P('person', 230, 440, 1, '#117864'),
      P('person', 390, 445, 0.95, '#8e44ad'), P('cat', 120, 452, 1, '#f39c12'),
      P('bird', 120, 85, 1, '#2c3e50'), P('bird', 250, 60, 0.85, '#2c3e50'),
      P('kite', 420, 110, 1.05, '#e91e63'), P('balloon', 520, 200, 1, '#f1c40f'),
      P('crate', 520, 452, 0.95, '#a9713f'), P('sign', 95, 215, 0.9, '#fdfefe', 'PANTAI 07'),
      P('flag', 478, 300, 1, '#e74c3c'), P('lantern', 330, 300, 0.95, '#e67e22'),
      P('flower', 180, 468, 0.95, '#e91e63'), P('barrel', 300, 462, 0.9, '#5d6d7e'),
    ],
    spares: [P('balloon', 80, 150, 0.95, '#2471a3'), P('crate', 420, 465, 0.85, '#a9713f')],
  },
  {
    id: 'kebun', name: 'Kebun Binatang Mini', stamp: '🦒', sky: ['#abebc6', '#eafaf1'],
    props: [
      P('tree', 90, 290, 1.3, '#1e8449'), P('tree', 508, 290, 1.3, '#229954'),
      P('sign', 298, 80, 1.1, '#fdfefe', 'KEBUN MINI'), P('person', 200, 432, 1, '#c0392b'),
      P('person', 400, 432, 1, '#2471a3'), P('cat', 298, 455, 1.15, '#f39c12'),
      P('bird', 180, 110, 1, '#8e44ad'), P('bird', 420, 95, 0.9, '#e67e22'),
      P('flower', 75, 455, 1, '#e91e63'), P('flower', 525, 455, 1, '#f1c40f'),
      P('bench', 298, 395, 1, '#935116'), P('lamp', 150, 360, 1, '#f7dc6f'),
      P('lamp', 450, 360, 1, '#f7dc6f'), P('balloon', 298, 185, 1, '#e74c3c'),
      P('crate', 110, 448, 0.95, '#a9713f'), P('flag', 492, 150, 1, '#229954'),
    ],
    spares: [P('flower', 200, 468, 0.9, '#9b59b6'), P('balloon', 95, 160, 0.95, '#2471a3')],
  },
  {
    id: 'rooftop', name: 'Atap Kota Senja', stamp: '🌇', sky: ['#f5b041', '#ec7063'],
    props: [
      P('window', 110, 300, 1.1, '#f9e79f'), P('window', 230, 330, 1, '#f9e79f'),
      P('window', 375, 320, 1.1, '#f9e79f'), P('window', 492, 295, 1, '#f9e79f'),
      P('lamp', 80, 430, 1, '#f7dc6f'), P('lamp', 520, 430, 1, '#f7dc6f'),
      P('person', 200, 440, 1, '#1b2631'), P('person', 400, 440, 1, '#641e16'),
      P('cat', 300, 458, 1, '#2c3e50'), P('flag', 298, 130, 1.2, '#e74c3c'),
      P('lantern', 150, 190, 1, '#e67e22'), P('lantern', 448, 190, 1, '#e74c3c'),
      P('bird', 120, 80, 1, '#2c3e50'), P('bird', 470, 70, 0.9, '#2c3e50'),
      P('flower', 120, 462, 1, '#e91e63'), P('flower', 482, 462, 1, '#f1c40f'),
    ],
    spares: [P('lantern', 298, 240, 0.95, '#f39c12'), P('crate', 300, 462, 0.85, '#a9713f')],
  },
  {
    id: 'sawah', name: 'Sawah & Lumbung', stamp: '🌾', sky: ['#f9e79f', '#fdebd0'],
    props: [
      P('sign', 298, 300, 1, '#fdfefe', 'LUMBUNG 5'), P('person', 150, 435, 1, '#117864'),
      P('person', 450, 435, 1, '#922b21'), P('cat', 298, 458, 1, '#f39c12'),
      P('bird', 130, 90, 1, '#2c3e50'), P('bird', 300, 65, 0.9, '#2c3e50'),
      P('bird', 465, 95, 1, '#2c3e50'), P('kite', 210, 150, 1, '#e74c3c'),
      P('kite', 395, 140, 0.9, '#2471a3'), P('crate', 95, 452, 0.95, '#a9713f'),
      P('crate', 505, 452, 0.95, '#a9713f'), P('flower', 205, 465, 1, '#e91e63'),
      P('flower', 395, 465, 1, '#e67e22'), P('lamp', 298, 395, 1, '#f7dc6f'),
      P('flag', 90, 240, 1, '#229954'), P('umbrella', 508, 330, 1, '#e91e63'),
    ],
    spares: [P('barrel', 200, 460, 0.85, '#5d6d7e'), P('flower', 298, 472, 0.85, '#9b59b6')],
  },
  {
    id: 'festival', name: 'Festival Malam', stamp: '🎆', sky: ['#1b2631', '#2e4057'],
    props: [
      P('lantern', 90, 150, 1.15, '#e74c3c'), P('lantern', 200, 115, 1.05, '#f39c12'),
      P('lantern', 400, 115, 1.05, '#e91e63'), P('lantern', 508, 150, 1.15, '#2471a3'),
      P('tent', 140, 380, 1.25, '#8e44ad'), P('tent', 458, 380, 1.25, '#117864'),
      P('sign', 298, 205, 1.15, '#fdfefe', 'FESTIVAL'), P('person', 240, 440, 1, '#f39c12'),
      P('person', 360, 440, 1, '#e74c3c'), P('cat', 298, 462, 1, '#f5b7b1'),
      P('balloon', 298, 110, 1, '#f1c40f'), P('flag', 90, 270, 1, '#e74c3c'),
      P('flag', 508, 270, 1, '#2471a3'), P('lamp', 180, 330, 1, '#f7dc6f'),
      P('lamp', 418, 330, 1, '#f7dc6f'), P('crate', 298, 400, 0.95, '#a9713f'),
    ],
    spares: [P('balloon', 110, 250, 0.95, '#e91e63'), P('lantern', 298, 300, 0.95, '#229954')],
  },
];

export const TOTAL_DIFFERENCES = LOCATIONS.length * DIFFS_PER_LEVEL; // 96
export const MODES = [
  { id: 'santai', name: 'Santai', desc: 'Tanpa timer · 5 petunjuk', hints: 5, time: 0, mistakes: 99 },
  { id: 'kilat', name: 'Kilat', desc: '90 detik/level · bonus waktu', hints: 3, time: 90, mistakes: 99 },
  { id: 'tantangan', name: 'Tantangan', desc: '3 kesalahan = gagal · 2 petunjuk', hints: 2, time: 0, mistakes: 3 },
];
