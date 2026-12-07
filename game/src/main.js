// main.js — the entry point of Warung Senja: canvas, loop and photo scenes.
// ?shot=1..4 stages a real game state for screenshots; without it the game
// starts at dusk with the opening line from Mbok Sari.

import { freshState, countTasks } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove, cursorFor } from './input.js';
import { say } from './dialogue.js';
import { play, startRadio, stopRadio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = freshState();
let mouse = null;
let startTime = performance.now();
let lastTick = startTime;

/** Stage a real game state for a screenshot (?shot=1..4). */
function stageShot(shot) {
  const s = freshState();
  if (shot === 1) {
    // Opening: lantern unlit, Moli asleep, two objects in the strip.
    say(s, 'Mbok Sari', 'Raka, kamu pulang juga. Lenteranya kosong, radionya mati, dan Moli lapar. Bantu Mbok, ya?');
    s.hover = 'lantern';
  } else if (shot === 2) {
    // The lantern is lit and Moli has moved to the windowsill.
    s.lantern = 'lit';
    s.cat = 'sill';
    s.drawer = 'empty';
    s.inventory = ['matches', 'battery'];
    say(s, 'Mbok Sari', 'Terang sudah! Perahu-perahu bisa lihat warung kita dari laut.');
    s.hover = 'radio';
  } else if (shot === 3) {
    // The radio plays; the fish is in hand.
    s.lantern = 'lit';
    s.cat = 'sill';
    s.drawer = 'empty';
    s.radio = 'playing';
    s.fishTaken = true;
    s.inventory = ['matches', 'fish'];
    say(s, 'Mbok Sari', 'Ah, kroncongnya... sudah lama tidak dengar lagu ini.');
    s.hover = 'cat';
  } else if (shot === 4) {
    // Evening done: lantern lit, radio playing, Moli fed.
    s.lantern = 'lit';
    s.cat = 'fed';
    s.drawer = 'empty';
    s.radio = 'playing';
    s.fishTaken = true;
    s.inventory = ['matches'];
    s.tasksDone = 3;
    s.won = true;
    s.clicks = 9;
    say(s, 'Mbok Sari', 'Warung Senja menyala lagi. Terima kasih, Nak. Duduklah, makan dulu.');
  }
  s.tasksDone = countTasks(s);
  return s;
}

/** Restart the game from the beginning. */
function restart() {
  stopRadio();
  state = freshState();
  startTime = performance.now();
  lastTick = startTime;
}

/** One frame: advance time and draw. */
function frame(now) {
  const dt = Math.min((now - lastTick) / 1000, 0.1);
  lastTick = now;
  state.time += dt;
  const t = state.time;
  render(ctx, state, mouse, t);
  requestAnimationFrame(frame);
}

// Photo mode: stage a state from ?shot= and draw one still frame.
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  state = stageShot(shot);
  state.time = 3.2;
  render(ctx, state, mouse, state.time);
  document.title = `Warung Senja — shot ${shot}`;
} else {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
    handleMove(state, canvas, e);
    canvas.style.cursor = cursorFor(state, canvas, e);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse = null;
    state.hover = null;
  });
  canvas.addEventListener('click', (e) => {
    const sound = handleClick(state, canvas, e);
    if (sound === 'restart') restart();
  });
  window.addEventListener('keydown', (e) => {
    const sound = handleKey(state, e);
    if (sound === 'restart') restart();
    else if (sound) play(sound);
  });
  requestAnimationFrame(frame);
}
