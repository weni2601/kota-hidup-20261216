// audio-synth.js — gentle WebAudio synthesis, no audio files.
// Conservative master gain (0.14), soft sine/triangle voices only,
// nothing above 1.6 kHz, mute with the button or the M key.

const MASTER_GAIN = 0.14;
let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : MASTER_GAIN;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -24;
  comp.ratio.value = 6;
  master.connect(comp);
  comp.connect(ctx.destination);
  return ctx;
}

function tone(freq, startIn, dur, type, peak) {
  const c = ensureContext();
  if (!c || muted) return;
  if (c.state === 'suspended') c.resume();
  const t0 = c.currentTime + startIn;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak || 0.5, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  find(combo) {
    const base = 523.25 * Math.pow(2, Math.min(combo || 0, 8) / 12);
    tone(base, 0, 0.28, 'sine', 0.55);
    tone(base * 1.5, 0.07, 0.32, 'triangle', 0.35);
  },
  wrong() { tone(196, 0, 0.22, 'triangle', 0.4); tone(174.61, 0.09, 0.26, 'triangle', 0.32); },
  hint() { tone(880, 0, 0.18, 'sine', 0.3); tone(1174.66, 0.1, 0.22, 'sine', 0.25); },
  click() { tone(659.25, 0, 0.1, 'triangle', 0.25); },
  levelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.4, 'sine', 0.45));
  },
  cityAlive() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.4));
  },
  fail() { tone(329.63, 0, 0.3, 'triangle', 0.35); tone(261.63, 0.16, 0.42, 'triangle', 0.35); },
};

export function setMuted(value) {
  muted = !!value;
  if (master && ctx) master.gain.setValueAtTime(muted ? 0 : MASTER_GAIN, ctx.currentTime);
  return muted;
}
export function isMuted() { return muted; }

// Offline render of the loudest cue stack so tests can measure the peak
// level numerically instead of guessing. Returns peak amplitude 0..1.
export async function measurePeak() {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OC) return -1;
  const off = new OC(1, 44100, 44100);
  const m = off.createGain(); m.gain.value = MASTER_GAIN; m.connect(off.destination);
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => {
    const o = off.createOscillator(); const g = off.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    const t0 = i * 0.05;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.55, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    o.connect(g); g.connect(m); o.start(t0); o.stop(t0 + 0.6);
  });
  const buf = await off.startRendering();
  const data = buf.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  return peak;
}
