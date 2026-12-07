// state.js — the whole game state for Warung Senja, and the fresh-state factory.
// One object holds everything the game needs to draw, save and stage.

/** The item definitions: id, display name and a short description. */
export const ITEMS = {
  kerosene: { id: 'kerosene', name: 'Minyak Tanah', desc: 'Botol minyak tanah untuk lentera.' },
  matches: { id: 'matches', name: 'Korek Api', desc: 'Korek api kayu, masih kering.' },
  battery: { id: 'battery', name: 'Baterai', desc: 'Baterai radio, masih baru.' },
  fish: { id: 'fish', name: 'Ikan', desc: 'Ikan segar dari pagi tadi.' },
};

/** A fresh game state: dusk at the warung, nothing done yet. */
export function freshState() {
  return {
    // What the player carries. The strip always shows two objects at the start.
    inventory: ['kerosene', 'matches'],
    selected: null, // id of the selected inventory item, or null
    // Lantern: 'empty' -> 'filled' -> 'lit'
    lantern: 'empty',
    // Radio: 'silent' -> 'playing'
    radio: 'silent',
    // Drawer under the counter: 'stuck' (cat sleeps on it) -> 'open' -> 'empty'
    drawer: 'stuck',
    // Moli the cat: 'asleep' (on the counter, on the drawer) -> 'sill' (on the windowsill) -> 'fed'
    cat: 'asleep',
    // Fish basket: whether a fish has been taken
    fishTaken: false,
    // How many of the three evening tasks are done
    tasksDone: 0,
    // Whether the ending overlay is showing
    won: false,
    // Dialogue: who speaks and what they say
    speaker: 'Mbok Sari',
    line: 'Raka, kamu pulang juga. Lenteranya kosong, radionya mati, dan Moli lapar. Bantu Mbok, ya?',
    // Narration line shown after an examine or a failed use
    note: '',
    // Play time in seconds, and how many clicks the player made
    time: 0,
    clicks: 0,
    // Which hotspot the mouse is over (for the hover glow), or null
    hover: null,
    // Which hotspot is focused by keyboard (Tab), or null
    focus: null,
  };
}

/** The three evening tasks, each with a test on the state. */
export const TASKS = [
  { id: 'lantern', label: 'Nyalakan lentera', done: (s) => s.lantern === 'lit' },
  { id: 'radio', label: 'Hidupkan radio', done: (s) => s.radio === 'playing' },
  { id: 'cat', label: 'Beri Moli makan', done: (s) => s.cat === 'fed' },
];

/** Recompute tasksDone from the state. */
export function countTasks(state) {
  return TASKS.filter((t) => t.done(state)).length;
}

/** Whether every evening task is done. */
export function allTasksDone(state) {
  return countTasks(state) === TASKS.length;
}

/** Add an item to the inventory (no duplicates). */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Remove an item from the inventory. */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}
