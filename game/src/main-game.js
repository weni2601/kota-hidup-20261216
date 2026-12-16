// main-game.js — KOTA HIDUP: spot the difference, wake the city.
// Twist: every difference you find brings the right-hand scene to life —
// lamps light, flags wave, people move, the clock advances, fireworks grow —
// and the "Kehidupan Kota" meter fills. 12 locations, 96 differences, 3 modes.

import { LOCATIONS, MODES, PANEL_W, PANEL_H } from './levels-12-locations.js';
import { buildLevel, CLICK_RADIUS } from './differences-96.js';
import { drawBackdrop, drawProp } from './painters-scenes.js';
import { dailySeed, hashSeed } from './rng-seed.js';
import { sfx, setMuted, isMuted, measurePeak } from './audio-synth.js';

const W = 1280, H = 720;
const PANEL_Y = 104, LEFT_X = 28, RIGHT_X = 656;
const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
const DEMO = params.get('demo');
const seed = params.get('seed') || DEMO || dailySeed();

const state = {
  screen: 'map', // map | play | win
  mode: MODES[0],
  levelIndex: 0,
  level: null,
  found: new Set(),
  score: 0, combo: 0, bestCombo: 0, mistakes: 0, hintsLeft: 5,
  hintUntil: 0, hintCooldownUntil: 0, hintDiff: null,
  timeLeft: 0, elapsed: 0, paused: false, overlay: null, // clear | fail
  message: '', messageUntil: 0,
  wrongMarks: [], particles: [], shakeUntil: 0,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, show: false },
  progress: loadProgress(),
  buttons: [],
  demoDone: false,
};
window.__KOTA__ = { done: false, score: 0, stars: 0, level: 0, found: 0, errors: [] };
window.addEventListener('error', (e) => window.__KOTA__.errors.push(String(e.message || e)));
window.__KOTA_MEASURE_PEAK__ = measurePeak;

function loadProgress() {
  const blank = { stars: Array(12).fill(0), stamps: Array(12).fill(false), best: 0 };
  try {
    const raw = localStorage.getItem('kota-hidup-progress');
    if (!raw) return blank;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.stars) && Array.isArray(parsed.stamps)) return parsed;
  } catch (err) { /* private mode: play in memory */ }
  return blank;
}
function saveProgress() {
  try { localStorage.setItem('kota-hidup-progress', JSON.stringify(state.progress)); } catch (err) { /* ignore */ }
}

// ------------------------------------------------------------ level flow
function startLevel(index) {
  state.levelIndex = index;
  state.level = buildLevel(seed, index);
  state.found = new Set();
  state.combo = 0; state.mistakes = 0;
  state.hintsLeft = state.mode.hints;
  state.timeLeft = state.mode.time;
  state.elapsed = 0; state.paused = false; state.overlay = null;
  state.wrongMarks = []; state.particles = []; state.hintDiff = null;
  state.screen = 'play';
  say('Temukan 8 perbedaan — hidupkan ' + state.level.location.name + '!');
}
function lifeRatio() {
  if (!state.level) return 0;
  return state.found.size / state.level.diffs.length;
}
function say(text) { state.message = text; state.messageUntil = performance.now() + 3400; }

function starsForLevel() {
  let stars = 3;
  if (state.mistakes >= 2) stars--;
  if (state.mistakes >= 5) stars--;
  if (state.mode.id === 'kilat' && state.timeLeft < 20) stars = Math.max(1, stars - 1);
  return Math.max(1, stars);
}

function levelCleared() {
  const stars = starsForLevel();
  let bonus = 0;
  if (state.mode.id === 'kilat') bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  const i = state.levelIndex;
  state.progress.stars[i] = Math.max(state.progress.stars[i], stars);
  state.progress.stamps[i] = true;
  state.progress.best = Math.max(state.progress.best, state.score);
  saveProgress();
  state.overlay = { kind: 'clear', stars, bonus };
  sfx.levelClear();
  if (i === LOCATIONS.length - 1) sfx.cityAlive();
}
function levelFailed(reason) {
  state.overlay = { kind: 'fail', reason };
  sfx.fail();
}

function clickPanel(px, py, side) {
  if (state.screen !== 'play' || state.paused || state.overlay || !state.level) return;
  let best = null, bestDist = 1e9;
  for (const diff of state.level.diffs) {
    if (state.found.has(diff.id)) continue;
    const d = Math.hypot(diff.x - px, diff.y - py);
    if (d < bestDist) { bestDist = d; best = diff; }
  }
  if (best && bestDist <= CLICK_RADIUS) {
    state.found.add(best.id);
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 20;
    state.score += gained;
    burst(LEFT_X + best.x, PANEL_Y + best.y);
    burst(RIGHT_X + best.x, PANEL_Y + best.y);
    sfx.find(state.combo);
    const left = state.level.diffs.length - state.found.size;
    say(left > 0 ? '+' + gained + ' · Kota makin hidup! Sisa ' + left + ' perbedaan.'
      : 'Semua ketemu — ' + state.level.location.name + ' hidup sepenuhnya!');
    if (state.found.size === state.level.diffs.length) {
      setTimeout(levelCleared, SHOT ? 0 : 650);
    }
  } else {
    state.combo = 0;
    state.mistakes++;
    state.score = Math.max(0, state.score - 30);
    state.wrongMarks.push({ x: (side === 'right' ? RIGHT_X : LEFT_X) + px, y: PANEL_Y + py, until: performance.now() + 700 });
    state.shakeUntil = performance.now() + 260;
    sfx.wrong();
    if (state.mode.id === 'tantangan' && state.mistakes >= state.mode.mistakes) {
      levelFailed('Tiga kesalahan — kota kembali tertidur.');
    } else {
      say('Bukan di situ. -30 poin' + (state.mode.id === 'tantangan' ? ' · Kesalahan ' + state.mistakes + '/3' : ''));
    }
  }
  syncProbe();
}
function burst(x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    state.particles.push({
      x, y, vx: Math.cos(a) * (40 + (i % 5) * 16), vy: Math.sin(a) * (40 + (i % 5) * 16) - 24,
      born: performance.now(), life: 620, color: ['#ffd93d', '#ff8fab', '#7bf1a8', '#6ecbff'][i % 4],
    });
  }
}
function useHint() {
  const now = performance.now();
  if (state.screen !== 'play' || state.overlay || state.paused) return;
  if (state.hintsLeft <= 0) { say('Petunjuk habis untuk level ini.'); return; }
  if (now < state.hintCooldownUntil) { say('Petunjuk sedang mengisi ulang…'); return; }
  const remaining = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  state.hintDiff = remaining[hashSeed(seed + state.levelIndex + state.found.size) % remaining.length];
  state.hintsLeft--;
  state.hintUntil = now + 1700;
  state.hintCooldownUntil = now + 4000;
  state.score = Math.max(0, state.score - 15);
  sfx.hint();
  say('Petunjuk: lingkaran berdenyut menandai satu perbedaan.');
}
function syncProbe() {
  window.__KOTA__.score = state.score;
  window.__KOTA__.level = state.levelIndex;
  window.__KOTA__.found = state.found.size;
  window.__KOTA__.stars = state.progress.stars.reduce((a, b) => a + b, 0);
}

// ------------------------------------------------------------ drawing kit
function rr(x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function text(str, x, y, size, color, align, weight) {
  g.fillStyle = color;
  g.font = (weight || 'bold') + ' ' + size + 'px system-ui, "Segoe UI", sans-serif';
  g.textAlign = align || 'left';
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
function chip(x, y, label, value, accent) {
  rr(x, y, 118, 52, 12); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.stroke();
  text(label, x + 59, y + 15, 12, '#a9c3e8', 'center');
  text(value, x + 59, y + 37, 23, accent || '#ffffff', 'center');
}
function button(x, y, w, h, label, action, fill) {
  rr(x, y, w, h, 13);
  g.fillStyle = fill || '#2b4a7f'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 17, '#ffffff', 'center');
  state.buttons.push({ x, y, w, h, action });
}

function drawHeader() {
  const grad = g.createLinearGradient(0, 0, W, 92);
  grad.addColorStop(0, '#16264d'); grad.addColorStop(1, '#274b8f');
  g.fillStyle = grad; g.fillRect(0, 0, W, 92);
  text('🏙️ KOTA HIDUP', 30, 32, 36, '#ffd93d', 'left');
  text('Tiap perbedaan yang ketemu menghidupkan kota!', 32, 68, 16.5, '#cfe1ff', 'left', '600');
  if (state.screen === 'play' && state.level) {
    const left = state.level.diffs.length - state.found.size;
    chip(430, 20, 'SISA PERBEDAAN', String(left), '#ffd93d');
    chip(558, 20, 'SKOR', String(state.score));
    const timer = state.mode.id === 'kilat'
      ? Math.max(0, Math.ceil(state.timeLeft)) + ' dtk'
      : Math.floor(state.elapsed / 60) + ':' + String(Math.floor(state.elapsed % 60)).padStart(2, '0');
    chip(686, 20, state.mode.name.toUpperCase(), timer, state.mode.id === 'kilat' && state.timeLeft < 15 ? '#ff8fab' : '#7bf1a8');
    chip(814, 20, 'KOMBO', 'x' + Math.max(1, state.combo), '#6ecbff');
  }
  text('12 lokasi · 96 perbedaan · 3 mode', 1250, 34, 20, '#ffffff', 'right');
  text('seed: ' + seed, 1250, 64, 14, '#a9c3e8', 'right', '600');
}

function drawPanel(x, props, alive, isRight, t) {
  g.save();
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 16);
  g.clip();
  g.save();
  g.translate(x, PANEL_Y);
  drawBackdrop(g, state.level.location.id, PANEL_W, PANEL_H, t, alive);
  for (const prop of props) {
    if (prop.hidden) continue;
    drawProp(g, prop, t, alive);
  }
  g.restore();
  if (isRight) {
    // The sleeping-city veil lifts as differences are found.
    g.fillStyle = 'rgba(38,48,84,' + ((1 - alive) * 0.34).toFixed(3) + ')';
    g.fillRect(x, PANEL_Y, PANEL_W, PANEL_H);
  }
  // found rings on both panels
  for (const diff of state.level.diffs) {
    if (!state.found.has(diff.id)) continue;
    g.beginPath(); g.arc(x + diff.x, PANEL_Y + diff.y, 30, 0, 6.284);
    g.strokeStyle = '#2ee66b'; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.arc(x + diff.x, PANEL_Y + diff.y, 35, 0, 6.284);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.stroke();
    text('✓', x + diff.x + 24, PANEL_Y + diff.y - 26, 22, '#2ee66b', 'center');
  }
  if (state.hintDiff && performance.now() < state.hintUntil) {
    const pulse = 30 + Math.sin(performance.now() / 130) * 8;
    g.beginPath(); g.arc(x + state.hintDiff.x, PANEL_Y + state.hintDiff.y, pulse, 0, 6.284);
    g.strokeStyle = '#ffcf3f'; g.lineWidth = 5; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
  }
  if (state.cursor.show) {
    g.beginPath(); g.arc(x + state.cursor.x, PANEL_Y + state.cursor.y, 20, 0, 6.284);
    g.strokeStyle = '#ff8fab'; g.lineWidth = 3.5; g.stroke();
    g.beginPath(); g.arc(x + state.cursor.x, PANEL_Y + state.cursor.y, 3.5, 0, 6.284);
    g.fillStyle = '#ff8fab'; g.fill();
  }
  g.restore();
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 16);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.stroke();
  const tag = isRight ? 'KOTA BANGUN →' : '← KOTA TIDUR';
  rr(x + 14, PANEL_Y + 12, 148, 30, 15);
  g.fillStyle = 'rgba(16,24,46,.78)'; g.fill();
  text(tag, x + 88, PANEL_Y + 28, 14.5, isRight ? '#7bf1a8' : '#cfe1ff', 'center');
}

function drawPlay(t) {
  const shake = performance.now() < state.shakeUntil ? Math.sin(performance.now() / 18) * 5 : 0;
  g.save(); g.translate(shake, 0);
  drawPanel(LEFT_X, state.level.leftProps, 0.22, false, t);
  drawPanel(RIGHT_X, state.level.rightProps, lifeRatio(), true, t);
  g.restore();
  // wrong marks + particles
  const now = performance.now();
  state.wrongMarks = state.wrongMarks.filter((m) => m.until > now);
  for (const m of state.wrongMarks) {
    g.strokeStyle = '#ff4757'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(m.x - 14, m.y - 14); g.lineTo(m.x + 14, m.y + 14);
    g.moveTo(m.x + 14, m.y - 14); g.lineTo(m.x - 14, m.y + 14);
    g.stroke();
  }
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    const age = (now - p.born) / 1000;
    g.globalAlpha = 1 - (now - p.born) / p.life;
    g.beginPath(); g.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 5, 0, 6.284);
    g.fillStyle = p.color; g.fill();
  }
  g.globalAlpha = 1;
  // footer: life meter + controls + message
  text(state.level.location.stamp + ' Level ' + (state.levelIndex + 1) + '/12 — ' + state.level.location.name, 30, 626, 19, '#ffffff', 'left');
  text('Kehidupan Kota', 30, 660, 15, '#a9c3e8', 'left', '600');
  rr(178, 646, 430, 26, 13); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
  const lifeW = 430 * lifeRatio();
  if (lifeW > 4) {
    const grad = g.createLinearGradient(178, 0, 608, 0);
    grad.addColorStop(0, '#ffb703'); grad.addColorStop(1, '#2ee66b');
    rr(178, 646, lifeW, 26, 13); g.fillStyle = grad; g.fill();
  }
  text(Math.round(lifeRatio() * 100) + '%', 622, 660, 18, '#ffd93d', 'left');
  if (now < state.messageUntil) text(state.message, 30, 696, 16.5, '#cfe1ff', 'left', '600');
  const cool = Math.max(0, Math.ceil((state.hintCooldownUntil - now) / 1000));
  button(760, 622, 150, 52, '💡 Petunjuk ' + state.hintsLeft + (cool ? ' (' + cool + ')' : ''), useHint, '#7a5b12');
  button(922, 622, 104, 52, state.paused ? '▶ Lanjut' : '⏸ Jeda', () => { state.paused = !state.paused; }, '#2b4a7f');
  button(1038, 622, 104, 52, isMuted() ? '🔇 Senyap' : '🔊 Suara', () => setMuted(!isMuted()), '#2b4a7f');
  button(1154, 622, 96, 52, '🗺 Peta', () => { state.screen = 'map'; state.overlay = null; }, '#2b4a7f');
  if (state.paused) drawOverlayCard('⏸ Jeda', 'Kota menunggu sebentar…', [['▶ Lanjut main', () => { state.paused = false; }]]);
  if (state.overlay) drawEndOverlay();
}

function drawOverlayCard(title, body, actions) {
  g.fillStyle = 'rgba(10,16,34,.62)'; g.fillRect(0, 92, W, H - 92);
  rr(380, 196, 520, 336, 22); g.fillStyle = '#1d2f57'; g.fill();
  g.strokeStyle = '#ffd93d'; g.lineWidth = 3; g.stroke();
  text(title, 640, 250, 34, '#ffd93d', 'center');
  body.split('\n').forEach((lineStr, i) => text(lineStr, 640, 302 + i * 32, 19, '#e8f0ff', 'center', '600'));
  actions.forEach(([label, action], i) => {
    button(480, 392 + i * 62, 320, 54, label, action, i === 0 ? '#1e8449' : '#2b4a7f');
  });
}
function drawEndOverlay() {
  const o = state.overlay;
  if (o.kind === 'fail') {
    drawOverlayCard('🌙 Kota Tertutup', o.reason + '\nSkor sementara: ' + state.score, [
      ['↻ Coba lagi', () => startLevel(state.levelIndex)],
    ]);
    button(480, 454, 320, 54, '🗺 Kembali ke peta', () => { state.screen = 'map'; state.overlay = null; }, '#2b4a7f');
    return;
  }
  const last = state.levelIndex === LOCATIONS.length - 1;
  const stars = '★★★'.slice(0, o.stars) + '☆☆☆'.slice(0, 3 - o.stars);
  drawOverlayCard(
    last ? '🎆 SELURUH KOTA HIDUP!' : '🌟 ' + state.level.location.name + ' Hidup!',
    stars + '   Skor ' + state.score + (o.bonus ? '  (bonus waktu +' + o.bonus + ')' : '') +
    '\nStempel ' + state.level.location.stamp + ' terkumpul · Kombo terbaik x' + Math.max(1, state.bestCombo),
    [last
      ? ['🏆 Lihat koleksi stempel', () => { state.screen = 'win'; state.overlay = null; }]
      : ['▶ Level berikutnya: ' + LOCATIONS[state.levelIndex + 1].name, () => startLevel(state.levelIndex + 1)]],
  );
  button(480, 454, 320, 54, '🗺 Kembali ke peta', () => { state.screen = 'map'; state.overlay = null; }, '#2b4a7f');
}

function drawMap(t) {
  const grad = g.createLinearGradient(0, 92, 0, H);
  grad.addColorStop(0, '#1c3263'); grad.addColorStop(1, '#13224a');
  g.fillStyle = grad; g.fillRect(0, 92, W, H - 92);
  text('🗺 Peta Rute Kota — bangunkan 12 lokasi, kumpulkan 12 stempel', 640, 126, 24, '#ffffff', 'center');
  // winding route: two rows of six, snake order
  const pos = LOCATIONS.map((_, i) => {
    const row = Math.floor(i / 6), col = i % 6;
    const cx = row === 0 ? 150 + col * 196 : 150 + (5 - col) * 196;
    return { x: cx, y: 218 + row * 168 };
  });
  g.strokeStyle = 'rgba(255,217,61,.55)'; g.lineWidth = 5; g.setLineDash([12, 10]);
  g.beginPath();
  pos.forEach((p, i) => { if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); });
  g.stroke(); g.setLineDash([]);
  LOCATIONS.forEach((loc, i) => {
    const p = pos[i];
    const done = state.progress.stamps[i];
    const pulse = done ? 0 : Math.sin(t * 3 + i) * 3;
    g.beginPath(); g.arc(p.x, p.y, 52 + pulse, 0, 6.284);
    g.fillStyle = done ? '#1e8449' : '#2b4a7f'; g.fill();
    g.strokeStyle = done ? '#7bf1a8' : '#ffd93d'; g.lineWidth = 3.5; g.stroke();
    text(loc.stamp, p.x, p.y - 14, 34, '#ffffff', 'center');
    text(String(i + 1), p.x, p.y + 24, 17, '#ffd93d', 'center');
    text(loc.name, p.x, p.y + 74, 16.5, '#e8f0ff', 'center');
    const st = state.progress.stars[i];
    text('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st), p.x, p.y + 96, 15, '#ffd93d', 'center');
    state.buttons.push({ x: p.x - 56, y: p.y - 56, w: 112, h: 112, action: () => { sfx.click(); startLevel(i); } });
  });
  // mode cards
  MODES.forEach((mode, i) => {
    const x = 150 + i * 340, y = 566;
    const active = state.mode.id === mode.id;
    rr(x, y, 300, 74, 16);
    g.fillStyle = active ? '#7a5b12' : 'rgba(255,255,255,.09)'; g.fill();
    g.strokeStyle = active ? '#ffd93d' : 'rgba(255,255,255,.3)'; g.lineWidth = active ? 3.5 : 1.5; g.stroke();
    text((active ? '● ' : '○ ') + mode.name, x + 150, y + 26, 22, '#ffffff', 'center');
    text(mode.desc, x + 150, y + 54, 15.5, '#cfe1ff', 'center', '600');
    state.buttons.push({ x, y, w: 300, h: 74, action: () => { state.mode = mode; sfx.click(); } });
  });
  text('Klik lokasi untuk main · H petunjuk · P jeda · M senyap · panah+Enter kursor cermin', 640, 676, 15.5, '#a9c3e8', 'center', '600');
}

function drawWin(t) {
  const grad = g.createLinearGradient(0, 92, 0, H);
  grad.addColorStop(0, '#274b8f'); grad.addColorStop(1, '#16264d');
  g.fillStyle = grad; g.fillRect(0, 92, W, H - 92);
  text('🎆 KOTA HIDUP SEPENUHNYA!', 640, 134, 40, '#ffd93d', 'center');
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  text('12 lokasi bangun · 96 perbedaan ditemukan · ' + totalStars + '/36 bintang · Skor ' + state.score,
    640, 176, 21, '#e8f0ff', 'center');
  LOCATIONS.forEach((loc, i) => {
    const x = 140 + (i % 6) * 200, y = 278 + Math.floor(i / 6) * 152;
    const bobY = Math.sin(t * 2.4 + i * 0.8) * 4;
    g.save(); g.translate(x, y + bobY); g.rotate(Math.sin(i * 2.3) * 0.06);
    rr(-84, -60, 168, 120, 14); g.fillStyle = '#fdf6e3'; g.fill();
    g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.setLineDash([7, 6]); g.stroke(); g.setLineDash([]);
    text(loc.stamp, 0, -22, 42, '#2c3e50', 'center');
    text(loc.name, 0, 22, loc.name.length > 16 ? 13.5 : 15.5, '#4a2c14', 'center');
    const st = state.progress.stars[i];
    text('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st), 0, 46, 16, '#e67e22', 'center');
    g.restore();
  });
  button(440, 596, 190, 56, '🗺 Peta kota', () => { state.screen = 'map'; }, '#2b4a7f');
  button(652, 596, 190, 56, '↻ Main lagi', () => { state.score = 0; startLevel(0); }, '#1e8449');
}

function draw(t) {
  state.buttons = [];
  g.fillStyle = '#10182e'; g.fillRect(0, 0, W, H);
  drawHeader();
  if (state.screen === 'map') drawMap(t);
  else if (state.screen === 'win') drawWin(t);
  else drawPlay(t);
}

// ------------------------------------------------------------ input
function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('pointerdown', (evt) => {
  const p = canvasPos(evt);
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.action(); return; }
  }
  if (state.screen !== 'play') return;
  if (p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
    if (p.x >= LEFT_X && p.x <= LEFT_X + PANEL_W) clickPanel(p.x - LEFT_X, p.y - PANEL_Y, 'left');
    else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PANEL_W) clickPanel(p.x - RIGHT_X, p.y - PANEL_Y, 'right');
  }
});
window.addEventListener('keydown', (evt) => {
  const step = evt.shiftKey ? 42 : 18;
  if (evt.key.startsWith('Arrow')) {
    state.cursor.show = true;
    if (evt.key === 'ArrowLeft') state.cursor.x -= step;
    if (evt.key === 'ArrowRight') state.cursor.x += step;
    if (evt.key === 'ArrowUp') state.cursor.y -= step;
    if (evt.key === 'ArrowDown') state.cursor.y += step;
    state.cursor.x = Math.max(10, Math.min(PANEL_W - 10, state.cursor.x));
    state.cursor.y = Math.max(10, Math.min(PANEL_H - 10, state.cursor.y));
    evt.preventDefault();
  } else if (evt.key === 'Enter' && state.screen === 'play') {
    clickPanel(state.cursor.x, state.cursor.y, 'left');
  } else if (evt.key === 'h' || evt.key === 'H') useHint();
  else if (evt.key === 'p' || evt.key === 'P') state.paused = !state.paused;
  else if (evt.key === 'm' || evt.key === 'M') setMuted(!isMuted());
  else if (evt.key === 'Escape') { state.screen = 'map'; state.overlay = null; state.paused = false; }
});
function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ------------------------------------------------------------ staged shots
function stageShot() {
  if (SHOT === 'cover') {
    state.mode = MODES[1];
    startLevel(0);
    state.score = 340; state.combo = 3; state.bestCombo = 3; state.elapsed = 41; state.timeLeft = 64;
    state.level.diffs.slice(0, 3).forEach((d) => state.found.add(d.id));
    say('Kota makin hidup! Sisa 5 perbedaan.');
  } else if (SHOT === 'map') {
    state.progress.stars = [3, 3, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0];
    state.progress.stamps = [true, true, true, true, true, false, false, false, false, false, false, false];
    state.mode = MODES[1];
    state.screen = 'map';
  } else if (SHOT === 'scene') {
    state.mode = MODES[2];
    startLevel(11);
    state.score = 5120; state.combo = 4; state.bestCombo = 6; state.elapsed = 96; state.mistakes = 1;
    state.level.diffs.slice(0, 4).forEach((d) => state.found.add(d.id));
    say('Festival menyala! Sisa 4 perbedaan.');
  } else if (SHOT === 'win') {
    state.progress.stars = [3, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 3];
    state.progress.stamps = Array(12).fill(true);
    state.score = 12480;
    state.screen = 'win';
  }
  syncProbe();
}

// ------------------------------------------------------------ autopilot
function runDemo() {
  const rhythm = 55 + (hashSeed(DEMO) % 45); // 55..99 ms between finds, varies by seed
  const wrongsPlanned = hashSeed(DEMO + 'w') % 3; // 0..2 deliberate misses
  let wrongsDone = 0;
  state.mode = MODES[hashSeed(DEMO + 'm') % 3];
  state.score = 0;
  startLevel(0);
  const tick = () => {
    if (state.overlay) {
      if (state.overlay.kind === 'fail') { startLevel(state.levelIndex); }
      else if (state.levelIndex === LOCATIONS.length - 1) {
        state.screen = 'win'; state.overlay = null;
        state.demoDone = true;
        syncProbe();
        window.__KOTA__.done = true;
        document.title = 'KOTA-DEMO-DONE score=' + state.score + ' stars=' + window.__KOTA__.stars;
        return;
      } else startLevel(state.levelIndex + 1);
      setTimeout(tick, rhythm);
      return;
    }
    const remaining = state.level.diffs.filter((d) => !state.found.has(d.id));
    if (!remaining.length) { setTimeout(tick, rhythm); return; }
    if (wrongsDone < wrongsPlanned && state.levelIndex === 2 + wrongsDone && remaining.length === 6) {
      wrongsDone++;
      clickPanel(24, 24, 'left'); // a corner miss, far from every centre
    } else if (state.levelIndex === 4 && remaining.length === 5 && state.hintsLeft === state.mode.hints) {
      useHint();
    } else {
      const diff = remaining[0];
      clickPanel(diff.x, diff.y, diff.id % 2 ? 'right' : 'left');
    }
    setTimeout(tick, rhythm);
  };
  setTimeout(tick, 120);
}

// ------------------------------------------------------------ main loop
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (state.screen === 'play' && !state.paused && !state.overlay && !SHOT) {
    state.elapsed += dt;
    if (state.mode.id === 'kilat') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; levelFailed('Waktu habis — kota kembali tertidur.'); }
    }
  }
  draw(SHOT ? 1.35 : now / 1000);
  requestAnimationFrame(frame);
}
if (SHOT) stageShot();
else if (DEMO !== null) runDemo();
requestAnimationFrame(frame);
syncProbe();
