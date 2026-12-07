// render.js — draws Warung Senja: the painted dusk scene, the people in it,
// the hotspots, and the dialogue and inventory panels.
// Everything is drawn with canvas paths and gradients; no image files.

import { clamp, lerp } from './util.js';
import { BASKET, BOATS, CAT_SPOTS, DRAWER, GRANDMA, LANTERN, RADIO, SCENE_H, SCENE_W, SEA, WARUNG, fireflies, stars } from './scene.js';
import { ITEMS, TASKS } from './state.js';
import { hotspotAt } from './hotspots.js';

const STARS = stars();
const FLIES = fireflies();

/** A vertical gradient. */
function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

/** The dusk sky, the sea and the boats. */
function drawSkySea(ctx, time) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, SCENE_H, [
    [0, '#1b1e3f'], [0.45, '#4a2b5e'], [0.72, '#c65f3c'], [1, '#e89a4e'],
  ]);
  ctx.fillRect(0, 0, SCENE_W, 470);
  // Stars fading in as dusk deepens.
  for (const s of STARS) {
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = clamp(a, 0, 0.9);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun sinking behind the sea.
  const sun = ctx.createRadialGradient(1080, 430, 6, 1080, 430, 130);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 150, 80, 0.55)');
  sun.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(920, 280, 320, 190);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(1080, 430, 34, 0, Math.PI * 2);
  ctx.fill();
  // The sea.
  ctx.fillStyle = vgrad(ctx, 0, 430, 0, SCENE_H, [[0, '#2c4a6b'], [1, '#16283e']]);
  ctx.fillRect(0, 430, SCENE_W, 130);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 448 + i * 15;
    const w = 60 + ((i * 37) % 90);
    const x = ((i * 211 + time * 12) % 1300) - 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  // Fishing boats with tiny lights.
  for (const b of BOATS) {
    ctx.fillStyle = '#1d2b3a';
    ctx.beginPath();
    ctx.moveTo(b.x - 34 * b.s, b.y);
    ctx.lineTo(b.x + 34 * b.s, b.y);
    ctx.lineTo(b.x + 22 * b.s, b.y + 12 * b.s);
    ctx.lineTo(b.x - 22 * b.s, b.y + 12 * b.s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a4a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - 26 * b.s);
    ctx.stroke();
    ctx.fillStyle = '#ffcf7d';
    ctx.beginPath();
    ctx.arc(b.x, b.y - 6 * b.s, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The wooden warung: roof, posts, counter, shelf and window. */
function drawWarung(ctx, state) {
  // Back wall in shadow.
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(200, 180, 880, 260);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 220; x < 1060; x += 42) ctx.fillRect(x, 180, 3, 260);
  // Window with the sea beyond.
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(WARUNG.window.x - 8, WARUNG.window.y - 8, WARUNG.window.w + 16, WARUNG.window.h + 16);
  ctx.fillStyle = '#e89a4e';
  ctx.fillRect(WARUNG.window.x, WARUNG.window.y, WARUNG.window.w, WARUNG.window.h);
  ctx.fillStyle = '#2c4a6b';
  ctx.fillRect(WARUNG.window.x, WARUNG.window.y + 70, WARUNG.window.w, 60);
  ctx.strokeStyle = '#7a5a3a';
  ctx.lineWidth = 6;
  ctx.strokeRect(WARUNG.window.x, WARUNG.window.y, WARUNG.window.w, WARUNG.window.h);
  ctx.beginPath();
  ctx.moveTo(WARUNG.window.x + 60, WARUNG.window.y);
  ctx.lineTo(WARUNG.window.x + 60, WARUNG.window.y + WARUNG.window.h);
  ctx.moveTo(WARUNG.window.x, WARUNG.window.y + 65);
  ctx.lineTo(WARUNG.window.x + WARUNG.window.w, WARUNG.window.y + 65);
  ctx.stroke();
  // Roof.
  ctx.fillStyle = '#8a4a2a';
  ctx.beginPath();
  ctx.moveTo(WARUNG.roofX - 30, WARUNG.roofY + WARUNG.roofH);
  ctx.lineTo(WARUNG.roofX + 40, WARUNG.roofY - 26);
  ctx.lineTo(WARUNG.roofX + WARUNG.roofW - 40, WARUNG.roofY - 26);
  ctx.lineTo(WARUNG.roofX + WARUNG.roofW + 30, WARUNG.roofY + WARUNG.roofH);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a85f33';
  for (let x = WARUNG.roofX + 20; x < WARUNG.roofX + WARUNG.roofW - 10; x += 56) {
    ctx.fillRect(x, WARUNG.roofY - 22, 10, 52);
  }
  // Posts.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(WARUNG.leftPost.x, WARUNG.leftPost.y, WARUNG.leftPost.w, WARUNG.leftPost.h);
  ctx.fillRect(WARUNG.rightPost.x, WARUNG.rightPost.y, WARUNG.rightPost.w, WARUNG.rightPost.h);
  // Shelf with jars.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(WARUNG.shelf.x, WARUNG.shelf.y, WARUNG.shelf.w, WARUNG.shelf.h);
  const jarColors = ['#c98a4b', '#7a9a5a', '#b05a5a'];
  jarColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(WARUNG.shelf.x + 30 + i * 52, WARUNG.shelf.y - 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(WARUNG.shelf.x + 18 + i * 52, WARUNG.shelf.y - 30, 24, 8);
  });
  // Counter.
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(WARUNG.counter.x, WARUNG.counter.y, WARUNG.counter.w, WARUNG.counter.h);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(WARUNG.counter.x, WARUNG.counter.y, WARUNG.counter.w, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let x = WARUNG.counter.x + 24; x < WARUNG.counter.x + WARUNG.counter.w; x += 48) {
    ctx.fillRect(x, WARUNG.counter.y + 12, 3, WARUNG.counter.h - 12);
  }
  // Drawer under the counter: pulled out with the battery showing when open.
  const drawerOpen = state.drawer === 'open';
  const dy = drawerOpen ? 14 : 0;
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(DRAWER.x, DRAWER.y, DRAWER.w, DRAWER.h + (drawerOpen ? 14 : 0));
  ctx.fillStyle = '#5a3820';
  ctx.fillRect(DRAWER.x, DRAWER.y + dy, DRAWER.w, DRAWER.h);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.strokeRect(DRAWER.x, DRAWER.y + dy, DRAWER.w, DRAWER.h);
  ctx.fillStyle = '#d8b078';
  ctx.beginPath();
  ctx.arc(DRAWER.x + DRAWER.w / 2, DRAWER.y + dy + DRAWER.h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  if (drawerOpen) {
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(DRAWER.x + 18, DRAWER.y - 12, 30, 12);
    ctx.fillStyle = '#3a6ab0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('+', DRAWER.x + 30, DRAWER.y - 2);
  }
  // Grass at the stall's edge, with fireflies.
  ctx.fillStyle = '#2a3a24';
  ctx.fillRect(0, 514, SCENE_W, 46);
}

/** Mbok Sari behind the counter: grey bun, kebaya, warm smile. */
function drawGrandma(ctx, time) {
  const g = GRANDMA;
  const bob = Math.sin(time * 1.2) * 2;
  const cx = g.x + g.w / 2;
  // Body: batik kebaya.
  ctx.fillStyle = '#7a3a5a';
  ctx.beginPath();
  ctx.moveTo(cx - 58, g.y + g.h);
  ctx.quadraticCurveTo(cx - 66, g.y + 90, cx - 40, g.y + 62);
  ctx.lineTo(cx + 40, g.y + 62);
  ctx.quadraticCurveTo(cx + 66, g.y + 90, cx + 58, g.y + g.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8c878';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 40, g.y + 70);
  ctx.quadraticCurveTo(cx, g.y + 84, cx + 40, g.y + 70);
  ctx.stroke();
  // Head and grey bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(cx, g.y + 34 + bob, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(cx, g.y + 12 + bob, 26, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, g.y - 8 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, smile, and a warm blush.
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.arc(cx - 11, g.y + 32 + bob, 3, 0, Math.PI * 2);
  ctx.arc(cx + 11, g.y + 32 + bob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, g.y + 42 + bob, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 110, 90, 0.35)';
  ctx.beginPath();
  ctx.arc(cx - 18, g.y + 44 + bob, 6, 0, Math.PI * 2);
  ctx.arc(cx + 18, g.y + 44 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
}

/** Moli the cat: asleep curled up, or sitting on the windowsill. */
function drawCat(ctx, state, time) {
  const spot = CAT_SPOTS[state.cat === 'asleep' ? 'counter' : 'sill'];
  const x = spot.x;
  const y = spot.y;
  ctx.fillStyle = '#d8a05a';
  if (state.cat === 'asleep') {
    // Curled up, tail wrapped, breathing slowly.
    const breathe = 1 + Math.sin(time * 1.6) * 0.03;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(breathe, breathe);
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(38, -8, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, -20);
    ctx.lineTo(32, -32);
    ctx.lineTo(38, -20);
    ctx.moveTo(42, -22);
    ctx.lineTo(48, -32);
    ctx.lineTo(52, -20);
    ctx.fill();
    ctx.strokeStyle = '#a87a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-30, 8, 18, 0.3, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
    // "Z" puffs while she sleeps.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 20px Georgia, serif';
    const zp = (time * 0.5) % 1;
    ctx.globalAlpha = 1 - zp;
    ctx.fillText('z', x + 52, y - 26 - zp * 18);
    ctx.fillText('z', x + 64, y - 38 - zp * 18);
    ctx.globalAlpha = 1;
  } else {
    // Sitting upright on the sill, tail curled, watching the sea.
    ctx.beginPath();
    ctx.ellipse(0 + x, y, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 8, y - 26, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 38);
    ctx.lineTo(x + 2, y - 52);
    ctx.lineTo(x + 8, y - 38);
    ctx.moveTo(x + 14, y - 40);
    ctx.lineTo(x + 20, y - 52);
    ctx.lineTo(x + 26, y - 38);
    ctx.fill();
    ctx.strokeStyle = '#a87a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 26, y + 8, 14, 0.4, Math.PI * 0.95);
    ctx.stroke();
    ctx.fillStyle = '#2a2018';
    ctx.beginPath();
    ctx.arc(x + 14, y - 30, 2.5, 0, Math.PI * 2);
    ctx.fill();
    if (state.cat === 'fed') {
      // Content: closed happy eyes and a fish bone beside her.
      ctx.strokeStyle = '#2a2018';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 14, y - 30, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = '#e8e0d0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 34, y + 12);
      ctx.lineTo(x + 52, y + 12);
      ctx.moveTo(x + 52, y + 12);
      ctx.lineTo(x + 58, y + 6);
      ctx.moveTo(x + 52, y + 12);
      ctx.lineTo(x + 58, y + 18);
      ctx.stroke();
    }
  }
}

/** The hanging lantern, and its warm glow when lit. */
function drawLantern(ctx, state, time) {
  // Cord.
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(LANTERN.x, LANTERN.hangY);
  ctx.lineTo(LANTERN.x, LANTERN.y - LANTERN.r);
  ctx.stroke();
  if (state.lantern === 'lit') {
    const flicker = 0.85 + Math.sin(time * 7) * 0.06 + Math.sin(time * 13) * 0.04;
    const glow = ctx.createRadialGradient(LANTERN.x, LANTERN.y, 10, LANTERN.x, LANTERN.y, 260 * flicker);
    glow.addColorStop(0, 'rgba(255, 200, 110, 0.5)');
    glow.addColorStop(0.5, 'rgba(255, 170, 80, 0.18)');
    glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(LANTERN.x - 260, LANTERN.y - 260, 520, 520);
  }
  // Glass body.
  const lit = state.lantern === 'lit';
  ctx.fillStyle = lit ? '#ffe9a8' : state.lantern === 'filled' ? '#c9a86a' : '#8a7a5a';
  ctx.beginPath();
  ctx.moveTo(LANTERN.x - 20, LANTERN.y - LANTERN.r);
  ctx.lineTo(LANTERN.x + 20, LANTERN.y - LANTERN.r);
  ctx.lineTo(LANTERN.x + 26, LANTERN.y + LANTERN.r - 8);
  ctx.lineTo(LANTERN.x - 26, LANTERN.y + LANTERN.r - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Cap and flame.
  ctx.fillStyle = '#5a3820';
  ctx.fillRect(LANTERN.x - 22, LANTERN.y - LANTERN.r - 8, 44, 10);
  if (lit) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(LANTERN.x, LANTERN.y + 2, 7, 14 + Math.sin(time * 9) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.ellipse(LANTERN.x, LANTERN.y + 6, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The radio on the shelf, with music notes when it plays. */
function drawRadio(ctx, state, time) {
  ctx.fillStyle = '#4a2a1a';
  ctx.fillRect(RADIO.x, RADIO.y, RADIO.w, RADIO.h);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(RADIO.x + 4, RADIO.y + 4, RADIO.w - 8, RADIO.h - 8);
  // Speaker grille and dial.
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.arc(RADIO.x + 20, RADIO.y + RADIO.h / 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.radio === 'playing' ? '#7ac08a' : '#8a7a5a';
  ctx.beginPath();
  ctx.arc(RADIO.x + 54, RADIO.y + 14, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b078';
  ctx.lineWidth = 2;
  ctx.strokeRect(RADIO.x + 44, RADIO.y + 24, 20, 10);
  // Antenna.
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(RADIO.x + RADIO.w - 6, RADIO.y);
  ctx.lineTo(RADIO.x + RADIO.w + 14, RADIO.y - 26);
  ctx.stroke();
  if (state.radio === 'playing') {
    ctx.fillStyle = 'rgba(255, 240, 200, 0.9)';
    ctx.font = 'bold 22px Georgia, serif';
    const bob = Math.sin(time * 3) * 4;
    ctx.fillText('♪', RADIO.x + RADIO.w + 4, RADIO.y - 10 + bob);
    ctx.fillText('♫', RADIO.x - 16, RADIO.y - 22 - bob);
  }
}

/** The basket of fish on the counter. */
function drawBasket(ctx, state) {
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(BASKET.x, BASKET.y);
  ctx.lineTo(BASKET.x + BASKET.w, BASKET.y);
  ctx.lineTo(BASKET.x + BASKET.w - 10, BASKET.y + BASKET.h);
  ctx.lineTo(BASKET.x + 10, BASKET.y + BASKET.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4020';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(BASKET.x + 8 + i * 22, BASKET.y + 6);
    ctx.lineTo(BASKET.x + 4 + i * 22, BASKET.y + BASKET.h - 6);
    ctx.stroke();
  }
  if (!state.fishTaken) {
    ctx.fillStyle = '#7a9ab0';
    ctx.beginPath();
    ctx.ellipse(BASKET.x + BASKET.w / 2, BASKET.y - 6, 26, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(BASKET.x + BASKET.w / 2 + 24, BASKET.y - 6);
    ctx.lineTo(BASKET.x + BASKET.w / 2 + 36, BASKET.y - 14);
    ctx.lineTo(BASKET.x + BASKET.w / 2 + 36, BASKET.y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a2018';
    ctx.beginPath();
    ctx.arc(BASKET.x + BASKET.w / 2 - 14, BASKET.y - 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A hotspot's hover glow and label. */
function drawHotspotHints(ctx, state, mouse) {
  const hovered = mouse ? hotspotAt(state, mouse.x, mouse.y) : null;
  const focus = state.focus ? { id: state.focus } : null;
  const staged = state.hover ? { id: state.hover } : null;
  const show = hovered ?? focus ?? staged;
  if (!show) return;
  const list = [
    { id: 'lantern', label: 'Lentera' },
    { id: 'radio', label: 'Radio' },
    { id: 'drawer', label: 'Laci' },
    { id: 'cat', label: 'Moli si kucing' },
    { id: 'grandma', label: 'Mbok Sari' },
    { id: 'basket', label: 'Keranjang ikan' },
    { id: 'sea', label: 'Laut' },
  ];
  const entry = list.find((h) => h.id === show.id);
  if (!entry) return;
  // Find the hotspot's shape to ring it.
  const spots = {
    lantern: { x: LANTERN.x, y: LANTERN.y, r: LANTERN.r + 14 },
    radio: { x: RADIO.x + RADIO.w / 2, y: RADIO.y + RADIO.h / 2, r: 48 },
    drawer: { x: DRAWER.x + DRAWER.w / 2, y: DRAWER.y + DRAWER.h / 2, r: 62 },
    cat: { x: CAT_SPOTS[state.cat === 'asleep' ? 'counter' : 'sill'].x, y: CAT_SPOTS[state.cat === 'asleep' ? 'counter' : 'sill'].y - 16, r: 56 },
    grandma: { x: GRANDMA.x + GRANDMA.w / 2, y: GRANDMA.y + GRANDMA.h / 2, r: 110 },
    basket: { x: BASKET.x + BASKET.w / 2, y: BASKET.y + BASKET.h / 2, r: 58 },
    sea: { x: 140, y: 470, r: 70 },
  };
  const s = spots[entry.id];
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label.
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(entry.label).width + 24;
  const lx = clamp(s.x - w / 2, 8, SCENE_W - w - 8);
  const ly = clamp(s.y - s.r - 34, 8, SCENE_H - 30);
  ctx.fillStyle = 'rgba(20, 16, 10, 0.85)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(entry.label, lx + 12, ly + 19);
}

/** The dialogue panel and the inventory strip. */
function drawHud(ctx, state) {
  // Dialogue panel.
  ctx.fillStyle = 'rgba(24, 16, 10, 0.92)';
  ctx.fillRect(0, 560, SCENE_W, 80);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(SCENE_W, 560);
  ctx.stroke();
  ctx.fillStyle = '#e8c878';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(state.speaker, 24, 588);
  ctx.fillStyle = '#f5ead0';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, state.line, 24, 614, 1232, 24);
  if (state.note) {
    ctx.fillStyle = '#b8a888';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(state.note, 24, 636);
  }
  // Inventory strip.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 640, SCENE_W, 80);
  ctx.fillStyle = '#e8c878';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TAS', 24, 668);
  const slotW = 150;
  state.inventory.forEach((id, i) => {
    const x = 90 + i * (slotW + 12);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#6b4a1a' : '#5a4020';
    ctx.strokeStyle = selected ? '#ffe9a8' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, 652, slotW, 56, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, id, x + 28, 680);
    ctx.fillStyle = '#f5ead0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(ITEMS[id].name, x + 52, 676);
    ctx.fillStyle = '#b8a888';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`[${i + 1}]`, x + 52, 694);
  });
  // Task checklist on the right of the strip, one line.
  const done = TASKS.filter((t) => t.done(state)).length;
  ctx.fillStyle = '#e8c878';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Tugas malam ini: ${done}/3`, 1020, 668);
  ctx.font = '13px Georgia, serif';
  let tx = 900;
  TASKS.forEach((t) => {
    const label = `${t.done(state) ? '✓' : '○'} ${t.label}`;
    ctx.fillStyle = t.done(state) ? '#7ac08a' : '#b8a888';
    ctx.fillText(label, tx, 694);
    tx += ctx.measureText(label).width + 18;
  });
  // A hint line under the strip's right side.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Klik barang lalu klik tempatnya • Tab untuk pindah • Esc batal', 700, 706);
}

/** Wrap a line of text inside a width. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

/** A tiny icon for an inventory item. */
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'kerosene') {
    ctx.fillStyle = '#7a9a5a';
    ctx.fillRect(-8, -14, 16, 26);
    ctx.fillStyle = '#5a7a3a';
    ctx.fillRect(-4, -20, 8, 8);
    ctx.fillStyle = '#d8e8c0';
    ctx.fillRect(-5, -8, 10, 4);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b05a3a';
    ctx.fillRect(-10, -12, 20, 24);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(-10, -12, 20, 6);
    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(6, 4);
    ctx.stroke();
  } else if (id === 'battery') {
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(-7, -14, 14, 28);
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(-3, -18, 6, 5);
    ctx.fillStyle = '#3a6ab0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('+', -3, 4);
  } else if (id === 'fish') {
    ctx.fillStyle = '#7a9ab0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(20, -6);
    ctx.lineTo(20, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The ending overlay when every task is done. */
function drawEnding(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(16, 10, 20, 0.72)';
  ctx.fillRect(0, 0, SCENE_W, 560);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Warung Senja menyala lagi', SCENE_W / 2, 210);
  ctx.fillStyle = '#f5ead0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Lentera menyala, radio bernyanyi, Moli kenyang.', SCENE_W / 2, 258);
  ctx.fillText('Mbok Sari tersenyum. Malam ini warungnya hidup lagi.', SCENE_W / 2, 292);
  ctx.fillStyle = '#e8c878';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Selesai dalam ${state.clicks} klik • ★★★`, SCENE_W / 2, 340);
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Tekan R untuk main lagi', SCENE_W / 2, 380);
  ctx.textAlign = 'left';
}

/** Draw one frame of the game. */
export function render(ctx, state, mouse, time) {
  ctx.clearRect(0, 0, SCENE_W, 720);
  drawSkySea(ctx, time);
  drawWarung(ctx, state);
  drawGrandma(ctx, time);
  drawCat(ctx, state, time);
  drawLantern(ctx, state, time);
  drawRadio(ctx, state, time);
  drawBasket(ctx, state);
  // Fireflies over the grass.
  for (const f of FLIES) {
    const a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * 1.4 + f.phase));
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(f.x + Math.sin(time * 0.5 + f.phase) * 12, f.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHotspotHints(ctx, state, mouse);
  drawHud(ctx, state);
  drawEnding(ctx, state);
}
