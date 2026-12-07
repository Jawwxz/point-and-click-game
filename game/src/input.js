// input.js — mouse and keyboard for Warung Senja.
// Click a hotspot to touch it, or click an inventory item first and then a
// hotspot to use the item there. Tab cycles hotspots, Enter activates,
// 1-4 pick an inventory item, Esc cancels, R restarts after the ending.

import { hotspotAt, hotspots, activate } from './hotspots.js';
import { play, startRadio } from './audio.js';
import { DIALOGUE_Y, INVENTORY_Y, SCENE_W } from './scene.js';

/** The mouse position in canvas coordinates, or null when it left. */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** The inventory slot under a point, or null. */
function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_Y + 12 || y > INVENTORY_Y + 68) return null;
  const slotW = 150;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = 90 + i * (slotW + 12);
    if (x >= sx && x <= sx + slotW) return state.inventory[i];
  }
  return null;
}

/** Handle a click on the canvas. Returns a sound key, or null. */
export function handleClick(state, canvas, event) {
  const p = canvasPoint(canvas, event);
  // An inventory click selects (or deselects) an item.
  const slot = inventorySlotAt(state, p.x, p.y);
  if (slot) {
    state.selected = state.selected === slot ? null : slot;
    return 'click';
  }
  // A scene click hits a hotspot.
  if (p.y < DIALOGUE_Y) {
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      const sound = activate(state, h.id);
      if (sound === 'radio') startRadio();
      if (sound === 'win') {
        startRadio();
        play('win');
        return null;
      }
      if (sound) play(sound);
      return sound;
    }
  }
  return null;
}

/** Update the hovered hotspot from a mouse move. */
export function handleMove(state, canvas, event) {
  const p = canvasPoint(canvas, event);
  if (p.y >= DIALOGUE_Y) {
    state.hover = null;
    return;
  }
  const h = hotspotAt(state, p.x, p.y);
  state.hover = h ? h.id : null;
}

/** Handle a key press. Returns a sound key, or null. */
export function handleKey(state, event) {
  const list = hotspots(state);
  if (event.key === 'Tab') {
    event.preventDefault();
    const i = list.findIndex((h) => h.id === state.focus);
    state.focus = list[(i + 1) % list.length].id;
    state.hover = state.focus;
    return 'click';
  }
  if (event.key === 'Enter' || event.key === ' ') {
    if (state.focus) {
      event.preventDefault();
      const sound = activate(state, state.focus);
      if (sound === 'radio') startRadio();
      if (sound === 'win') {
        startRadio();
        play('win');
        return null;
      }
      if (sound) play(sound);
      return sound;
    }
    return null;
  }
  if (event.key === 'Escape') {
    state.selected = null;
    state.focus = null;
    state.hover = null;
    return null;
  }
  if (event.key >= '1' && event.key <= '9') {
    const i = Number(event.key) - 1;
    if (i < state.inventory.length) {
      const id = state.inventory[i];
      state.selected = state.selected === id ? null : id;
      return 'click';
    }
  }
  if ((event.key === 'r' || event.key === 'R') && state.won) {
    return 'restart';
  }
  return null;
}

/** The cursor style for a mouse position: pointer over something usable. */
export function cursorFor(state, canvas, event) {
  const p = canvasPoint(canvas, event);
  if (p.y >= DIALOGUE_Y) {
    return inventorySlotAt(state, p.x, p.y) ? 'pointer' : 'default';
  }
  return hotspotAt(state, p.x, p.y) ? 'pointer' : 'default';
}
