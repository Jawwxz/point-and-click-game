// hotspots.js — the clickable things in Warung Senja and what they do.
// Puzzles are solved from the story, not by combining everything with
// everything: each hotspot answers only the item (or touch) it makes sense for.

import { inCircle, inRect } from './util.js';
import { BASKET, CAT_SPOTS, DRAWER, GRANDMA, LANTERN, RADIO, WARUNG } from './scene.js';
import { addItem, allTasksDone, countTasks, removeItem } from './state.js';
import { EXAMINE, grandmaGreeting, grandmaHint, narrate, say, wrongUse } from './dialogue.js';

/** The hotspot list, in Tab order. Each has an id, a label and a hit shape. */
export function hotspots(state) {
  const cat = CAT_SPOTS[state.cat === 'asleep' ? 'counter' : 'sill'];
  return [
    { id: 'lantern', label: 'Lentera', shape: { kind: 'circle', x: LANTERN.x, y: LANTERN.y, r: LANTERN.r + 14 } },
    { id: 'radio', label: 'Radio', shape: { kind: 'rect', x: RADIO.x - 8, y: RADIO.y - 10, w: RADIO.w + 16, h: RADIO.h + 20 } },
    { id: 'drawer', label: 'Laci', shape: { kind: 'rect', x: DRAWER.x - 6, y: DRAWER.y - 6, w: DRAWER.w + 12, h: DRAWER.h + 12 } },
    { id: 'cat', label: 'Moli si kucing', shape: { kind: 'rect', x: cat.x - cat.w / 2 - 8, y: cat.y - cat.h - 8, w: cat.w + 16, h: cat.h + 16 } },
    { id: 'grandma', label: 'Mbok Sari', shape: { kind: 'rect', x: GRANDMA.x - 10, y: GRANDMA.y - 10, w: GRANDMA.w + 20, h: GRANDMA.h + 10 } },
    { id: 'basket', label: 'Keranjang ikan', shape: { kind: 'rect', x: BASKET.x - 8, y: BASKET.y - 8, w: BASKET.w + 16, h: BASKET.h + 16 } },
    { id: 'sea', label: 'Laut', shape: { kind: 'rect', x: 60, y: 440, w: 160, h: 60 } },
  ];
}

/** The hotspot under a point, or null. */
export function hotspotAt(state, x, y) {
  for (const h of hotspots(state)) {
    const s = h.shape;
    if (s.kind === 'circle' ? inCircle(x, y, s) : inRect(x, y, s)) return h;
  }
  return null;
}

/** Use an inventory item on a hotspot. Returns true when it did something. */
function useItem(state, item, id) {
  const name = { kerosene: 'Minyak tanah', matches: 'Korek api', battery: 'Baterai', fish: 'Ikan' }[item];
  if (id === 'lantern' && item === 'kerosene' && state.lantern === 'empty') {
    state.lantern = 'filled';
    removeItem(state, 'kerosene');
    say(state, 'Raka', 'Lenteranya sudah terisi. Sekarang nyalakan dengan korek.');
    return 'fill';
  }
  if (id === 'lantern' && item === 'matches' && state.lantern === 'filled') {
    state.lantern = 'lit';
    removeItem(state, 'matches');
    say(state, 'Mbok Sari', 'Terang sudah! Perahu-perahu bisa lihat warung kita dari laut.');
    return 'light';
  }
  if (id === 'radio' && item === 'battery' && state.radio === 'silent') {
    state.radio = 'playing';
    removeItem(state, 'battery');
    say(state, 'Mbok Sari', 'Ah, kroncongnya... sudah lama tidak dengar lagu ini.');
    return 'radio';
  }
  if (id === 'cat' && item === 'fish' && (state.cat === 'sill' || state.cat === 'asleep')) {
    state.cat = 'fed';
    removeItem(state, 'fish');
    say(state, 'Mbok Sari', 'Moli kenyang. Dia cuma mau diperhatikan.');
    return 'feed';
  }
  const hotspotName = { lantern: 'lentera', radio: 'radio', drawer: 'laci', cat: 'Moli', grandma: 'Mbok Sari', basket: 'keranjang ikan', sea: 'laut' }[id];
  narrate(state, wrongUse(name, hotspotName));
  return null;
}

/** Touch a hotspot with no item selected. Returns a sound key, or null. */
function touch(state, id) {
  switch (id) {
    case 'lantern':
      if (state.lantern === 'empty') narrate(state, EXAMINE.lanternEmpty);
      else if (state.lantern === 'filled') narrate(state, EXAMINE.lanternFilled);
      else narrate(state, EXAMINE.lanternLit);
      return null;
    case 'radio':
      narrate(state, state.radio === 'playing' ? EXAMINE.radioPlaying : EXAMINE.radioSilent);
      return null;
    case 'drawer':
      if (state.drawer === 'stuck') {
        narrate(state, EXAMINE.drawerStuck);
        return null;
      }
      if (state.drawer === 'open') {
        state.drawer = 'empty';
        addItem(state, 'battery');
        say(state, 'Raka', 'Baterai radio. Masih baru.');
        return 'pickup';
      }
      narrate(state, EXAMINE.drawerEmpty);
      return null;
    case 'cat':
      if (state.cat === 'asleep') {
        state.cat = 'sill';
        state.drawer = 'open';
        say(state, 'Mbok Sari', 'Moli pindah ke jendela. Dia memang suka lihat laut sore-sore.');
        return 'pet';
      }
      if (state.cat === 'sill') narrate(state, EXAMINE.catSill);
      else narrate(state, EXAMINE.catFed);
      return null;
    case 'grandma':
      say(state, 'Mbok Sari', state.tasksDone === 0 ? grandmaGreeting(state) : grandmaHint(state));
      return null;
    case 'basket':
      if (!state.fishTaken) {
        state.fishTaken = true;
        addItem(state, 'fish');
        say(state, 'Raka', 'Ikan segar. Moli pasti suka.');
        return 'pickup';
      }
      narrate(state, EXAMINE.basketEmpty);
      return null;
    case 'sea':
      narrate(state, EXAMINE.sea);
      return null;
    default:
      return null;
  }
}

/**
 * Activate a hotspot: with an item selected, use it; otherwise touch it.
 * Returns a sound key ('fill', 'light', 'radio', 'feed', 'pickup', 'pet', 'click') or null.
 */
export function activate(state, id) {
  state.clicks++;
  const sound = state.selected ? useItem(state, state.selected, id) : touch(state, id);
  state.tasksDone = countTasks(state);
  if (!state.won && allTasksDone(state)) {
    state.won = true;
    say(state, 'Mbok Sari', 'Warung Senja menyala lagi. Terima kasih, Nak. Duduklah, makan dulu.');
    return 'win';
  }
  return sound ?? 'click';
}
