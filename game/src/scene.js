// scene.js — the painted scene of Warung Senja: where everything sits.
// Geometry only; render.js does the drawing. Positions are in a 1280x720 canvas:
// the scene fills y 0..560, the dialogue panel y 560..640, the inventory strip y 640..720.

import { mulberry32 } from './util.js';

export const SCENE_W = 1280;
export const SCENE_H = 560;
export const DIALOGUE_Y = 560;
export const INVENTORY_Y = 640;

/** The warung stall: roof, posts, counter and shelves. */
export const WARUNG = {
  roofX: 180, roofY: 150, roofW: 920, roofH: 34,
  leftPost: { x: 210, y: 184, w: 26, h: 330 },
  rightPost: { x: 1044, y: 184, w: 26, h: 330 },
  counter: { x: 240, y: 430, w: 800, h: 84 },
  shelf: { x: 900, y: 300, w: 180, h: 12 },
  window: { x: 1080, y: 210, w: 120, h: 130 },
};

/** The hanging lantern, the scene's focal point. */
export const LANTERN = { x: 640, y: 216, r: 34, hangY: 184 };

/** The radio on the shelf. */
export const RADIO = { x: 990, y: 268, w: 74, h: 42 };

/** The drawer under the counter (the cat sleeps on it while it is stuck). */
export const DRAWER = { x: 280, y: 452, w: 110, h: 46 };

/** The basket of fresh fish on the counter. */
export const BASKET = { x: 880, y: 396, w: 96, h: 52 };

/** Moli the cat: asleep on the counter (on the drawer), then on the windowsill. */
export const CAT_SPOTS = {
  counter: { x: 335, y: 424, w: 96, h: 40 },
  sill: { x: 1140, y: 322, w: 88, h: 38 },
};

/** Mbok Sari behind the counter. */
export const GRANDMA = { x: 520, y: 250, w: 150, h: 190 };

/** The sea and the boats beyond the stall. */
export const SEA = { y: 470, horizon: 430 };
export const BOATS = [
  { x: 120, y: 452, s: 0.8 },
  { x: 1120, y: 462, s: 0.65 },
];

/** Fixed stars (seeded, so every render is identical). */
export function stars() {
  const rand = mulberry32(20261206);
  const out = [];
  for (let i = 0; i < 90; i++) {
    out.push({
      x: 20 + rand() * 1240,
      y: 10 + rand() * 240,
      r: 0.6 + rand() * 1.4,
      tw: rand() * Math.PI * 2,
    });
  }
  return out;
}

/** Fireflies drifting over the grass at the stall's edge. */
export function fireflies() {
  const rand = mulberry32(77);
  const out = [];
  for (let i = 0; i < 14; i++) {
    out.push({
      x: 60 + rand() * 1160,
      y: 500 + rand() * 50,
      phase: rand() * Math.PI * 2,
    });
  }
  return out;
}
