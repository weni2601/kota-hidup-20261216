// painters-scenes.js — every backdrop and prop is drawn procedurally.
// Twelve locations, twelve different silhouettes: harbour cranes, a warung
// kitchen, park trees, a station arch, a workshop, market stalls, library
// shelves, a lighthouse, zoo fences, rooftops, rice terraces, festival tents.
// "alive" (0..1) drives the twist: as differences are found the right panel
// wakes up — flags wave harder, lamps glow, people bob, the clock advances.

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fillStyle = fill; g.fill(); }
function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  g.fillStyle = fill; g.fill();
}
function line(g, x1, y1, x2, y2, stroke, w) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = w || 3; g.lineCap = 'round'; g.stroke();
}
function skyGrad(g, W, H, top, bottom) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function sun(g, x, y, r, fill) {
  circ(g, x, y, r * 1.7, 'rgba(255,220,130,.35)');
  circ(g, x, y, r, fill || '#ffd93d');
}
function cloud(g, x, y, s, fill) {
  g.fillStyle = fill || 'rgba(255,255,255,.85)';
  g.beginPath();
  g.ellipse(x, y, 42 * s, 16 * s, 0, 0, 6.284);
  g.ellipse(x - 26 * s, y + 5 * s, 28 * s, 12 * s, 0, 0, 6.284);
  g.ellipse(x + 28 * s, y + 5 * s, 30 * s, 13 * s, 0, 0, 6.284);
  g.fill();
}

// ------------------------------------------------------------------ props
export function drawProp(g, p, t, alive) {
  const s = p.s, x = p.x, y = p.y;
  g.save();
  g.translate(x, y);
  g.scale((p.flip || 1) * s, s);
  const bob = Math.sin(t * 2.4 + x * 0.05) * 3 * alive;
  switch (p.kind) {
    case 'lamp': {
      rect(g, -3, -52, 6, 52, '#2c3e50');
      if (p.lit) { circ(g, 0, -62, 26 + 6 * alive, 'rgba(255,214,90,.45)'); }
      circ(g, 0, -62, 11, p.lit ? '#ffe082' : '#7f8c8d');
      tri(g, -14, -70, 14, -70, 0, -86, '#2c3e50');
      break;
    }
    case 'lantern': {
      const sway = Math.sin(t * 1.8 + x * 0.04) * 0.12 * (0.3 + alive);
      g.rotate(sway);
      line(g, 0, -46, 0, -26, '#5d4037', 2.5);
      if (p.lit) circ(g, 0, 0, 34 + 8 * alive, 'rgba(255,180,80,.35)');
      g.beginPath(); g.ellipse(0, 0, 17, 23, 0, 0, 6.284);
      g.fillStyle = p.lit ? p.c : '#6e6e6e'; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, 8, 23, 0, 0, 6.284); g.stroke();
      rect(g, -8, -28, 16, 6, '#5d4037'); rect(g, -8, 22, 16, 6, '#5d4037');
      break;
    }
    case 'flag': {
      rect(g, -2.5, -78, 5, 78, '#5d4037');
      const wave = Math.sin(t * (2 + 5 * alive) + x * 0.03) * (3 + 9 * alive);
      g.beginPath();
      g.moveTo(2, -78);
      g.quadraticCurveTo(26, -78 + wave, 48, -68 + wave * 1.4);
      g.quadraticCurveTo(26, -56 + wave, 2, -52);
      g.closePath(); g.fillStyle = p.c; g.fill();
      circ(g, 0, -82, 5, '#f1c40f');
      break;
    }
    case 'clock': {
      circ(g, 0, 0, 34, '#fdfefe');
      g.beginPath(); g.arc(0, 0, 34, 0, 6.284); g.strokeStyle = p.c; g.lineWidth = 7; g.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        circ(g, Math.sin(a) * 26, -Math.cos(a) * 26, i % 3 === 0 ? 3 : 1.8, '#2c3e50');
      }
      const hour = (p.hour || 7) + alive * 2; // the city clock advances as it wakes
      const ha = (hour % 12) * Math.PI / 6, ma = ((hour % 1) * 12) * Math.PI / 6;
      line(g, 0, 0, Math.sin(ha) * 17, -Math.cos(ha) * 17, '#2c3e50', 5);
      line(g, 0, 0, Math.sin(ma) * 25, -Math.cos(ma) * 25, '#c0392b', 3.5);
      circ(g, 0, 0, 4, '#2c3e50');
      break;
    }
    case 'person': {
      g.translate(0, bob * 0.6);
      circ(g, 0, -52, 13, '#f5c99b');
      g.beginPath(); g.arc(0, -56, 13.5, Math.PI, 6.284); g.fillStyle = '#3b2f2f'; g.fill();
      rr(g, -13, -40, 26, 34, 8); g.fillStyle = p.c; g.fill();
      const arm = Math.sin(t * 3 + x * 0.05) * (4 + 14 * alive);
      line(g, 11, -32, 24, -18 + arm, p.c, 8);
      line(g, -11, -32, -22, -14 - arm * 0.5, p.c, 8);
      line(g, -6, -6, -9, 16, '#2c3e50', 9);
      line(g, 6, -6, 10, 16, '#2c3e50', 9);
      circ(g, 5, -53, 2, '#2c3e50');
      break;
    }
    case 'sign': {
      rect(g, -3, 8, 6, 30, '#5d4037');
      const w = Math.max(86, (p.label || '').length * 11 + 22);
      rr(g, -w / 2, -24, w, 34, 7); g.fillStyle = p.c; g.fill();
      g.strokeStyle = '#7e5109'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#4a2c14'; g.font = 'bold 16px system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(p.label || '', 0, -6);
      break;
    }
    case 'crate': {
      rr(g, -26, -24, 52, 48, 4); g.fillStyle = p.c; g.fill();
      g.strokeStyle = 'rgba(60,35,10,.55)'; g.lineWidth = 3; g.stroke();
      line(g, -26, -8, 26, -8, 'rgba(60,35,10,.5)', 3);
      line(g, -26, 9, 26, 9, 'rgba(60,35,10,.5)', 3);
      line(g, -26, -24, 26, 24, 'rgba(60,35,10,.35)', 3);
      break;
    }
    case 'barrel': {
      rr(g, -19, -28, 38, 56, 9); g.fillStyle = p.c; g.fill();
      rect(g, -19, -16, 38, 6, 'rgba(0,0,0,.3)');
      rect(g, -19, 10, 38, 6, 'rgba(0,0,0,.3)');
      g.beginPath(); g.ellipse(0, -28, 19, 6, 0, 0, 6.284);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
      break;
    }
    case 'boat': {
      g.translate(0, Math.sin(t * 1.6 + x * 0.04) * 4 * (0.3 + alive));
      g.rotate(Math.sin(t * 1.3 + x * 0.03) * 0.03 * (0.4 + alive));
      tri(g, -58, 6, 58, 6, 38, 30, p.c); tri(g, -58, 6, -38, 30, 38, 30, p.c);
      rect(g, -58, -2, 116, 9, '#5d4037');
      rect(g, -3, -78, 6, 78, '#5d4037');
      tri(g, 4, -76, 4, -8, 46, -8, '#fdfefe');
      tri(g, -4, -70, -4, -8, -36, -8, '#f9e79f');
      break;
    }
    case 'tree': {
      rect(g, -7, -30, 14, 62, '#6e4a2f');
      circ(g, 0, -78, 46, p.c); circ(g, -36, -52, 32, p.c); circ(g, 36, -52, 32, p.c);
      circ(g, -14, -88, 7, '#e74c3c'); circ(g, 18, -66, 7, '#e74c3c'); circ(g, 2, -48, 7, '#f39c12');
      break;
    }
    case 'window': {
      rr(g, -27, -36, 54, 72, 6); g.fillStyle = '#5d4037'; g.fill();
      rect(g, -21, -30, 42, 60, p.lit ? '#ffe082' : '#4a5a6a');
      if (p.lit) { circ(g, 0, 0, 44 + 8 * alive, 'rgba(255,214,90,.28)'); rect(g, -21, -30, 42, 60, '#ffe082'); }
      line(g, 0, -30, 0, 30, '#5d4037', 4); line(g, -21, 0, 21, 0, '#5d4037', 4);
      if (p.lit) { circ(g, -9, 8, 7, '#8e5b33'); rr(g, -16, 14, 14, 16, 4); g.fillStyle = '#8e5b33'; g.fill(); }
      break;
    }
    case 'awning': {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#fdfefe' : p.c;
        g.beginPath();
        g.moveTo(-66 + i * 22, -30); g.lineTo(-44 + i * 22, -30);
        g.lineTo(-38 + i * 22, 2); g.lineTo(-72 + i * 22, 2);
        g.closePath(); g.fill();
        circ(g, -55 + i * 22, 4, 11, i % 2 ? '#fdfefe' : p.c);
      }
      rect(g, -70, -36, 140, 8, '#5d4037');
      break;
    }
    case 'cat': {
      g.beginPath(); g.ellipse(0, 2, 24, 15, 0, 0, 6.284); g.fillStyle = p.c; g.fill();
      circ(g, 20, -10, 13, p.c);
      tri(g, 11, -19, 15, -32, 21, -20, p.c); tri(g, 23, -20, 30, -31, 32, -17, p.c);
      const tail = Math.sin(t * 3.2 + x * 0.05) * (4 + 12 * alive);
      g.beginPath(); g.moveTo(-22, 0);
      g.quadraticCurveTo(-40, -8, -38, -26 + tail);
      g.strokeStyle = p.c; g.lineWidth = 7; g.lineCap = 'round'; g.stroke();
      circ(g, 25, -11, 2.2, '#2c3e50');
      line(g, 30, -5, 40, -7, 'rgba(44,62,80,.6)', 1.6);
      break;
    }
    case 'bike': {
      const spin = t * (1 + 6 * alive);
      for (const wx of [-34, 36]) {
        g.beginPath(); g.arc(wx, 18, 21, 0, 6.284);
        g.strokeStyle = '#2c3e50'; g.lineWidth = 6; g.stroke();
        for (let i = 0; i < 3; i++) {
          const a = spin + i * 2.09;
          line(g, wx, 18, wx + Math.cos(a) * 19, 18 + Math.sin(a) * 19, '#95a5a6', 2.5);
        }
      }
      line(g, -34, 18, -6, -12, p.c, 6); line(g, -6, -12, 30, -14, p.c, 6);
      line(g, 30, -14, 36, 18, p.c, 6); line(g, -6, -12, 2, 18, p.c, 6);
      line(g, 2, 18, 36, 18, p.c, 5);
      rect(g, -20, -20, 24, 7, '#2c3e50');
      line(g, 30, -14, 38, -26, '#2c3e50', 5);
      break;
    }
    case 'wheel': {
      g.beginPath(); g.arc(0, 0, 30, 0, 6.284); g.strokeStyle = p.c; g.lineWidth = 13; g.stroke();
      g.beginPath(); g.arc(0, 0, 15, 0, 6.284); g.strokeStyle = '#95a5a6'; g.lineWidth = 5; g.stroke();
      circ(g, 0, 0, 6, '#5d6d7e');
      break;
    }
    case 'balloon': {
      g.translate(0, bob * 1.6);
      g.beginPath(); g.ellipse(0, -34, 24, 30, 0, 0, 6.284); g.fillStyle = p.c; g.fill();
      g.beginPath(); g.ellipse(-8, -46, 8, 13, -0.4, 0, 6.284);
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
      tri(g, -5, -5, 5, -5, 0, 3, p.c);
      g.beginPath(); g.moveTo(0, 3);
      g.quadraticCurveTo(8, 22, 0, 42);
      g.strokeStyle = '#5d4037'; g.lineWidth = 2; g.stroke();
      break;
    }
    case 'umbrella': {
      g.beginPath(); g.arc(0, 0, 52, Math.PI, 6.284); g.fillStyle = p.c; g.fill();
      for (let i = 0; i < 4; i++) circ(g, -39 + i * 26, 0, 13, p.c);
      g.beginPath(); g.arc(0, 0, 52, Math.PI, 6.284);
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2.5; g.stroke();
      line(g, 0, -52, 0, -64, '#5d4037', 4);
      line(g, 0, 0, 0, 52, '#5d4037', 5);
      break;
    }
    case 'pot': {
      g.beginPath(); g.ellipse(0, 8, 36, 27, 0, 0, 6.284); g.fillStyle = p.c; g.fill();
      g.beginPath(); g.ellipse(0, -16, 30, 9, 0, 0, 6.284);
      g.fillStyle = '#f5b041'; g.fill();
      circ(g, -10, -17, 6, '#e67e22'); circ(g, 9, -15, 6, '#229954'); circ(g, 0, -19, 5, '#e74c3c');
      const steam = (t * 0.7 + x * 0.01) % 1;
      g.globalAlpha = (0.25 + 0.6 * alive) * (1 - steam);
      circ(g, Math.sin(t * 2 + x) * 8, -30 - steam * 34, 7 + steam * 8, '#ffffff');
      g.globalAlpha = 1;
      break;
    }
    case 'bench': {
      rect(g, -52, -16, 104, 10, p.c); rect(g, -52, -38, 104, 9, p.c);
      rect(g, -52, -27, 104, 7, p.c);
      rect(g, -46, -6, 9, 26, '#2c3e50'); rect(g, 37, -6, 9, 26, '#2c3e50');
      break;
    }
    case 'kite': {
      g.translate(Math.sin(t * 1.7 + x * 0.04) * 8 * (0.3 + alive), bob);
      g.rotate(Math.sin(t * 2 + x * 0.03) * 0.14 * (0.3 + alive));
      tri(g, 0, -42, 30, 0, 0, 8, p.c); tri(g, 0, -42, -30, 0, 0, 8, '#f1c40f');
      tri(g, -30, 0, 0, 8, 0, 44, '#2471a3'); tri(g, 30, 0, 0, 8, 0, 44, p.c);
      g.beginPath(); g.moveTo(0, 44);
      g.quadraticCurveTo(14, 66, -4, 88);
      g.strokeStyle = '#5d4037'; g.lineWidth = 2; g.stroke();
      break;
    }
    case 'bird': {
      const flap = Math.sin(t * (4 + 8 * alive) + x * 0.06) * (6 + 14 * alive);
      g.translate(0, bob * 0.8);
      g.beginPath(); g.ellipse(0, 0, 17, 11, 0, 0, 6.284); g.fillStyle = p.c; g.fill();
      circ(g, 15, -7, 8, p.c);
      tri(g, 22, -8, 33, -5, 22, -2, '#f39c12');
      g.beginPath(); g.moveTo(-4, -4);
      g.quadraticCurveTo(-16, -20 - flap, -30, -14 - flap);
      g.quadraticCurveTo(-16, -2, -2, 3); g.closePath();
      g.fillStyle = p.c; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
      tri(g, -16, 0, -30, -6, -28, 6, p.c);
      circ(g, 17, -9, 2, '#ffffff');
      break;
    }
    case 'flower': {
      line(g, 0, 26, 0, -6, '#1e8449', 5);
      g.beginPath(); g.ellipse(-10, 12, 11, 5, -0.6, 0, 6.284); g.fillStyle = '#27ae60'; g.fill();
      g.beginPath(); g.ellipse(10, 16, 11, 5, 0.6, 0, 6.284); g.fillStyle = '#27ae60'; g.fill();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + Math.sin(t * 2 + x) * 0.05 * alive;
        circ(g, Math.cos(a) * 14, -16 + Math.sin(a) * 14, 10, p.c);
      }
      circ(g, 0, -16, 9, '#f9e79f');
      break;
    }
    case 'tent': {
      tri(g, -62, 30, 0, -62, 62, 30, p.c);
      tri(g, -24, 30, 0, -26, 24, 30, '#2c3e50');
      tri(g, 0, -62, 62, 30, 24, 30, 'rgba(255,255,255,.18)');
      line(g, 0, -62, 0, -80, '#5d4037', 4);
      tri(g, 0, -80, 26, -72 + Math.sin(t * 5) * 3 * alive, 0, -64, '#f1c40f');
      break;
    }
    case 'book': {
      rr(g, -24, -32, 48, 64, 5); g.fillStyle = p.c; g.fill();
      rect(g, -24, -32, 9, 64, 'rgba(0,0,0,.3)');
      rr(g, -8, -20, 26, 20, 3); g.fillStyle = '#fdfefe'; g.fill();
      rect(g, -8, 8, 26, 4, 'rgba(255,255,255,.8)');
      rect(g, -8, 17, 20, 4, 'rgba(255,255,255,.8)');
      break;
    }
    default: circ(g, 0, 0, 20, p.c);
  }
  g.restore();
}

// -------------------------------------------------------------- backdrops
const BACKDROPS = {
  pelabuhan(g, W, H, t, alive) {
    skyGrad(g, W, H, '#ffd9a0', '#ff9e7d');
    sun(g, 470, 105, 34);
    cloud(g, 130, 70, 0.9); cloud(g, 330, 48, 0.7);
    rect(g, 0, 300, W, 90, '#2e86ab');
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const wx = 30 + i * 82 + Math.sin(t * 1.5 + i) * 8 * (0.3 + alive);
      g.beginPath(); g.arc(wx, 330 + (i % 3) * 20, 18, 0.15, 2.9); g.stroke();
    }
    rect(g, 0, 390, W, H - 390, '#8a6a4a');
    for (let i = 0; i < 9; i++) rect(g, i * 70, 390, 4, H - 390, 'rgba(0,0,0,.18)');
    // crane silhouette
    rect(g, 286, 120, 10, 180, '#5d4037');
    line(g, 291, 125, 420, 165, '#5d4037', 8);
    line(g, 395, 158, 395, 215, '#5d4037', 3);
    rect(g, 378, 215, 34, 26, '#a9713f');
    tri(g, 0, 300, 150, 240, 300, 300, 'rgba(93,64,55,.35)');
  },
  warung(g, W, H) {
    skyGrad(g, W, H, '#fdebd0', '#f5cba7');
    rect(g, 0, 0, W, 300, '#f7dcb9');
    for (let i = 0; i < 6; i++) rect(g, 0, 40 + i * 46, W, 3, 'rgba(160,110,60,.25)');
    rect(g, 40, 250, W - 80, 26, '#935116');
    rect(g, 60, 276, 16, 130, '#7e5109'); rect(g, W - 76, 276, 16, 130, '#7e5109');
    rect(g, 0, 406, W, H - 406, '#c98d5e');
    for (let i = 0; i < 8; i++) rect(g, i * 76, 406, 3, H - 406, 'rgba(0,0,0,.15)');
    // hanging menu board + shelf jars
    rr(g, 428, 196, 120, 54, 6); g.fillStyle = '#4a2c14'; g.fill();
    g.fillStyle = '#fdebd0'; g.font = 'bold 15px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('NASI · SOTO', 488, 218); g.fillText('ES TEH 5RB', 488, 240);
    for (let i = 0; i < 5; i++) { rr(g, 56 + i * 34, 196, 26, 40, 5); g.fillStyle = ['#e74c3c', '#f39c12', '#229954', '#2471a3', '#8e44ad'][i]; g.fill(); }
    rect(g, 48, 238, 190, 8, '#935116');
  },
  taman(g, W, H, t, alive) {
    skyGrad(g, W, H, '#aed6f1', '#d6eaf8');
    sun(g, 90, 78, 30);
    cloud(g, 300, 62, 1); cloud(g, 490, 96, 0.8);
    rect(g, 0, 360, W, H - 360, '#58b368');
    g.beginPath(); g.ellipse(W / 2, H + 40, 300, 130, 0, 0, 6.284);
    g.fillStyle = '#e8d8b0'; g.fill();
    for (let i = 0; i < 26; i++) {
      const fx = (i * 67) % W, fy = 385 + ((i * 41) % 90);
      circ(g, fx, fy, 3.5, ['#e91e63', '#f1c40f', '#ffffff', '#e67e22'][i % 4]);
    }
    // distant skyline behind the park
    g.fillStyle = 'rgba(90,120,160,.35)';
    [30, 90, 430, 490, 540].forEach((bx, i) => rect(g, bx, 250 - (i % 3) * 34, 44, 120 + (i % 3) * 34, 'rgba(90,120,160,.35)'));
    void t; void alive;
  },
  stasiun(g, W, H) {
    skyGrad(g, W, H, '#f5b7b1', '#fadbd8');
    rect(g, 30, 60, W - 60, 330, '#b9775e');
    g.beginPath(); g.arc(W / 2, 150, 150, Math.PI, 6.284); g.fillStyle = '#a05f47'; g.fill();
    g.beginPath(); g.arc(W / 2, 150, 118, Math.PI, 6.284); g.fillStyle = '#fadbd8'; g.fill();
    for (const cx of [70, 150, 430, 510]) rect(g, cx, 170, 26, 220, '#93573f');
    rect(g, 0, 390, W, H - 390, '#7d7d7d');
    rect(g, 0, 452, W, 8, '#4a4a4a'); rect(g, 0, 474, W, 8, '#4a4a4a');
    for (let i = 0; i < 10; i++) rect(g, 14 + i * 62, 448, 34, 36, '#5d4037');
    // train nose at the left edge
    rr(g, -30, 268, 120, 122, 16); g.fillStyle = '#2471a3'; g.fill();
    rect(g, -30, 300, 120, 20, '#f1c40f');
    circ(g, 62, 352, 13, '#ffe082');
  },
  bengkel(g, W, H) {
    skyGrad(g, W, H, '#d5dbdb', '#eaeded');
    rect(g, 0, 0, W, 350, '#c9cfd4');
    for (let i = 0; i < 5; i++) rect(g, 0, 60 + i * 62, W, 4, 'rgba(90,100,110,.3)');
    rect(g, 36, 96, 150, 254, '#aeb8bf'); rect(g, W - 186, 96, 150, 254, '#aeb8bf');
    for (let i = 0; i < 6; i++) {
      rect(g, 46, 116 + i * 38, 130, 8, 'rgba(70,80,90,.45)');
      rect(g, W - 176, 116 + i * 38, 130, 8, 'rgba(70,80,90,.45)');
    }
    rect(g, 0, 350, W, H - 350, '#8d9299');
    g.strokeStyle = 'rgba(40,45,50,.5)'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(300, 452, 120, 16, 0, 0, 6.284); g.stroke();
    // tool board
    rr(g, 238, 196, 120, 66, 6); g.fillStyle = '#7e5109'; g.fill();
    g.fillStyle = '#fdebd0'; g.font = 'bold 14px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('TAMBAL BAN', 298, 222); g.fillText('SERVIS · OLI', 298, 244);
  },
  pasar(g, W, H) {
    skyGrad(g, W, H, '#fdebd0', '#fbeee6');
    sun(g, 520, 72, 28);
    cloud(g, 140, 62, 0.85);
    for (const sx of [36, 232, 428]) {
      rect(g, sx, 268, 132, 140, '#d9b48c');
      rect(g, sx, 268, 132, 14, '#935116');
      for (let i = 0; i < 4; i++) circ(g, sx + 24 + i * 30, 306, 13, ['#e74c3c', '#f39c12', '#229954', '#e91e63'][i]);
      for (let i = 0; i < 4; i++) circ(g, sx + 24 + i * 30, 340, 12, ['#f1c40f', '#8e44ad', '#e67e22', '#27ae60'][i]);
    }
    rect(g, 0, 408, W, H - 408, '#c9a877');
    for (let i = 0; i < 8; i++) rect(g, i * 76, 408, 3, H - 408, 'rgba(0,0,0,.13)');
  },
  perpus(g, W, H) {
    skyGrad(g, W, H, '#e8daef', '#f4ecf7');
    rect(g, 0, 0, W, 380, '#d9c6e8');
    for (const sx of [26, 446]) {
      rect(g, sx, 210, 124, 180, '#6e4a2f');
      for (let shelf = 0; shelf < 3; shelf++) {
        for (let i = 0; i < 7; i++) {
          rect(g, sx + 10 + i * 16, 226 + shelf * 56, 12, 42,
            ['#c0392b', '#2471a3', '#229954', '#f39c12', '#8e44ad', '#117864', '#ca6f1e'][(i + shelf) % 7]);
        }
        rect(g, sx + 4, 270 + shelf * 56, 116, 6, '#54381f');
      }
    }
    rect(g, 190, 356, 216, 20, '#935116');
    rect(g, 206, 376, 14, 60, '#7e5109'); rect(g, 376, 376, 14, 60, '#7e5109');
    rect(g, 0, 436, W, H - 436, '#b08cc4');
  },
  pantai(g, W, H, t, alive) {
    skyGrad(g, W, H, '#aed6f1', '#fdebd0');
    sun(g, 92, 80, 30);
    cloud(g, 300, 58, 0.9); cloud(g, 480, 92, 0.7);
    rect(g, 0, 270, W, 96, '#3aa6c9');
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const wx = 50 + i * 96 + Math.sin(t * 1.4 + i * 2) * 9 * (0.3 + alive);
      g.beginPath(); g.arc(wx, 300 + (i % 2) * 30, 20, 0.15, 2.9); g.stroke();
    }
    rect(g, 0, 366, W, H - 366, '#f2dcab');
    // lighthouse on the left rocks
    tri(g, 8, 366, 96, 366, 52, 316, '#7d7d7d');
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#fdfefe' : '#e74c3c';
      g.beginPath();
      g.moveTo(34 + i * 2, 322 - i * 42); g.lineTo(70 - i * 2, 322 - i * 42);
      g.lineTo(67 - i * 2, 280 - i * 42); g.lineTo(37 + i * 2, 280 - i * 42);
      g.closePath(); g.fill();
    }
    rect(g, 40, 138, 24, 20, '#2c3e50');
    circ(g, 52, 148, 7, '#ffe082');
    tri(g, 34, 138, 70, 138, 52, 116, '#2c3e50');
    if (alive > 0.05) {
      g.globalAlpha = 0.16 * alive;
      tri(g, 52, 148, 330, 96, 330, 196, '#ffe082');
      g.globalAlpha = 1;
    }
  },
  kebun(g, W, H) {
    skyGrad(g, W, H, '#abebc6', '#eafaf1');
    sun(g, 516, 76, 28);
    cloud(g, 150, 66, 0.9);
    rect(g, 0, 350, W, H - 350, '#6fbf73');
    // giraffe silhouette behind the fence
    g.fillStyle = '#d9a441';
    g.beginPath(); g.ellipse(430, 300, 62, 34, 0, 0, 6.284); g.fill();
    g.save(); g.translate(478, 282); g.rotate(-0.5); rect(g, -11, -118, 22, 124, '#d9a441'); g.restore();
    circ(g, 532, 168, 17, '#d9a441');
    line(g, 524, 154, 518, 136, '#b97f27', 5); line(g, 538, 154, 540, 136, '#b97f27', 5);
    for (const lx of [392, 420, 452, 478]) rect(g, lx, 322, 13, 66, '#d9a441');
    circ(g, 415, 292, 11, '#b97f27'); circ(g, 452, 308, 9, '#b97f27'); circ(g, 438, 282, 8, '#b97f27');
    // elephant left
    g.fillStyle = '#95a5a6';
    g.beginPath(); g.ellipse(140, 312, 58, 38, 0, 0, 6.284); g.fill();
    circ(g, 192, 296, 26, '#95a5a6');
    g.beginPath(); g.moveTo(210, 306); g.quadraticCurveTo(232, 340, 218, 372);
    g.strokeStyle = '#95a5a6'; g.lineWidth = 13; g.lineCap = 'round'; g.stroke();
    for (const lx of [104, 132, 158]) rect(g, lx, 338, 15, 52, '#95a5a6');
    // fence
    for (let i = 0; i < 12; i++) rect(g, 18 + i * 50, 392, 8, 52, '#935116');
    rect(g, 0, 404, W, 7, '#7e5109'); rect(g, 0, 428, W, 7, '#7e5109');
  },
  rooftop(g, W, H, t, alive) {
    skyGrad(g, W, H, '#f5b041', '#ec7063');
    sun(g, 298, 300, 44, '#ffdf8e');
    cloud(g, 120, 84, 0.9, 'rgba(255,200,170,.8)');
    cloud(g, 470, 120, 0.75, 'rgba(255,200,170,.8)');
    const towers = [[0, 250, 120], [118, 300, 105], [222, 225, 130], [350, 290, 110], [458, 240, 138]];
    for (const [bx, by, bw] of towers) {
      rect(g, bx, by, bw, H - by, '#4a3550');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const litWin = ((r * 3 + c + bx) % 4) / 4 < 0.25 + alive * 0.75;
        rect(g, bx + 14 + c * (bw / 3), by + 22 + r * 46, 18, 24, litWin ? '#ffe082' : '#33253a');
      }
    }
    rect(g, 0, 452, W, H - 452, '#38263e');
    // water tower
    rect(g, 262, 128, 72, 56, '#5d4037');
    tri(g, 254, 128, 342, 128, 298, 96, '#4a2c14');
    line(g, 272, 184, 262, 232, '#4a2c14', 7); line(g, 324, 184, 334, 232, '#4a2c14', 7);
    void t;
  },
  sawah(g, W, H) {
    skyGrad(g, W, H, '#f9e79f', '#fdebd0');
    sun(g, 500, 84, 32);
    cloud(g, 150, 70, 0.9);
    tri(g, 0, 300, 170, 190, 340, 300, 'rgba(39,174,96,.45)');
    tri(g, 260, 300, 440, 200, 596, 300, 'rgba(30,132,73,.4)');
    // barn
    rect(g, 218, 268, 160, 118, '#a93226');
    tri(g, 202, 268, 394, 268, 298, 196, '#7b241c');
    rect(g, 272, 316, 52, 70, '#641e16');
    line(g, 272, 316, 324, 386, '#f5b7b1', 5); line(g, 324, 316, 272, 386, '#f5b7b1', 5);
    // terraces
    const rows = ['#82c94e', '#6db83f', '#57a531', '#478c28'];
    rows.forEach((col, i) => {
      g.beginPath();
      g.moveTo(0, 386 + i * 27);
      g.quadraticCurveTo(W / 2, 366 + i * 27, W, 386 + i * 27);
      g.lineTo(W, 414 + i * 27); g.lineTo(0, 414 + i * 27);
      g.closePath(); g.fillStyle = col; g.fill();
    });
    g.strokeStyle = 'rgba(255,240,180,.8)'; g.lineWidth = 2.5;
    for (let i = 0; i < 30; i++) {
      const gx = 16 + (i * 53) % (W - 30), gy = 404 + ((i * 29) % 74);
      line(g, gx, gy, gx - 4, gy - 13, 'rgba(255,240,180,.85)', 2.5);
      line(g, gx, gy, gx + 4, gy - 13, 'rgba(255,240,180,.85)', 2.5);
    }
  },
  festival(g, W, H, t, alive) {
    skyGrad(g, W, H, '#1b2631', '#2e4057');
    circ(g, 516, 72, 26, '#f9e79f');
    circ(g, 504, 64, 22, '#1b2631');
    for (let i = 0; i < 42; i++) {
      const sx = (i * 83) % W, sy = (i * 47) % 210;
      circ(g, sx, sy, 1.8, 'rgba(255,255,255,.85)');
    }
    // fireworks grow with the city's life
    const bursts = [[120, 90, '#e91e63'], [300, 64, '#f1c40f'], [468, 104, '#4fc3f7']];
    bursts.forEach(([fx, fy, col], bi) => {
      const phase = ((t * 0.35 + bi * 0.37) % 1);
      const rad = (14 + phase * 44) * (0.35 + alive);
      g.globalAlpha = Math.max(0, 0.9 - phase) * (0.25 + alive * 0.75);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        line(g, fx + Math.cos(a) * rad * 0.45, fy + Math.sin(a) * rad * 0.45,
          fx + Math.cos(a) * rad, fy + Math.sin(a) * rad, col, 3);
      }
      g.globalAlpha = 1;
    });
    // string lights
    for (let row = 0; row < 2; row++) {
      g.beginPath(); g.moveTo(0, 168 + row * 44);
      g.quadraticCurveTo(W / 2, 216 + row * 44, W, 168 + row * 44);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke();
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const lx = u * W, ly = (1 - u) * (1 - u) * (168 + row * 44) + 2 * u * (1 - u) * (216 + row * 44) + u * u * (168 + row * 44);
        const on = (i + row) / 13 < 0.3 + alive * 0.7;
        circ(g, lx, ly + 7, on ? 6 : 4, on ? ['#f1c40f', '#e91e63', '#4fc3f7', '#82e0aa'][i % 4] : '#5d6d7e');
      }
    }
    rect(g, 0, 420, W, H - 420, '#22303f');
  },
};

export function drawBackdrop(g, locationId, W, H, t, alive) {
  const fn = BACKDROPS[locationId] || BACKDROPS.taman;
  fn(g, W, H, t, alive);
}
