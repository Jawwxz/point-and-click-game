// dialogue.js — every spoken line of Warung Senja.
// Mbok Sari remembers what the player has done: her greeting changes with
// the evening's progress, so the scene is worth re-reading.

/** Mbok Sari's greeting, chosen by how much of the evening is done. */
export function grandmaGreeting(state) {
  if (state.lantern === 'lit' && state.radio === 'playing' && state.cat === 'fed') {
    return 'Warung Senja menyala lagi. Terima kasih, Nak. Duduklah, makan dulu.';
  }
  if (state.lantern === 'lit' && state.radio === 'playing') {
    return 'Terang sudah, lagu sudah. Tinggal Moli yang belum makan.';
  }
  if (state.lantern === 'lit') {
    return 'Terang sudah! Perahu-perahu bisa lihat warung kita dari laut.';
  }
  if (state.radio === 'playing') {
    return 'Ah, kroncongnya... sudah lama tidak dengar lagu ini.';
  }
  if (state.cat === 'sill' || state.cat === 'fed') {
    return 'Moli pindah ke jendela. Dia memang suka lihat laut sore-sore.';
  }
  return 'Raka, kamu pulang juga. Lenteranya kosong, radionya mati, dan Moli lapar. Bantu Mbok, ya?';
}

/** What Mbok Sari says when the player talks to her again mid-task. */
export function grandmaHint(state) {
  if (state.lantern !== 'lit') {
    return 'Lentera dulu, Nak. Minyak tanah ada di tasmu, korek pun ada. Perahu butuh cahaya.';
  }
  if (state.drawer === 'stuck') {
    return 'Baterai radio ada di laci bawah. Tapi Moli tidur di atasnya — elus dulu dia.';
  }
  if (state.radio !== 'playing') {
    return 'Baterainya sudah di tanganmu. Pasang di radio, biar warung ini bernyanyi.';
  }
  if (state.cat !== 'fed') {
    return 'Moli lapar. Ambil ikan dari keranjang, kasih ke dia.';
  }
  return 'Semua sudah beres. Warung ini hidup lagi karenamu.';
}

/** Narration lines for examining things (no item selected). */
export const EXAMINE = {
  lanternEmpty: 'Lentera ini kosong. Perlu minyak tanah dulu, baru bisa dinyalakan.',
  lanternFilled: 'Lenteranya sudah terisi minyak. Tinggal dinyalakan dengan korek.',
  lanternLit: 'Lentera menyala hangat. Cahayanya sampai ke perahu di laut.',
  radioSilent: 'Radio tua ini diam. Baterainya habis.',
  radioPlaying: 'Radio bernyanyi pelan. Lagu kroncong kesukaan Mbok Sari.',
  drawerStuck: 'Laci ini macet. Moli tidur pulas di atasnya.',
  drawerOpen: 'Laci terbuka. Ada baterai di dalamnya.',
  drawerEmpty: 'Laci sudah kosong.',
  catAsleep: 'Moli tidur pulas di atas laci. Dia tidak mau diganggu... kecuali dielus.',
  catSill: 'Moli duduk di jendela, menatap laut. Ekornya bergoyang pelan.',
  catFed: 'Moli kenyang dan puas. Dia mendengkur di jendela.',
  basket: 'Ikan segar dari pagi tadi. Nelayan membawanya sebelum matahari terbit.',
  basketEmpty: 'Keranjang ikan sudah kosong. Moli menghabiskan yang terakhir.',
  sea: 'Perahu-perahu pulang sebelum gelap. Mereka mencari cahaya warung.',
  grandma: 'Mbok Sari tersenyum. Dia sudah menjaga warung ini empat puluh tahun.',
};

/** Feedback when an item does not fit a hotspot. */
export function wrongUse(itemName, hotspotName) {
  return `${itemName} tidak cocok di ${hotspotName}. Coba yang lain.`;
}

/** Set the dialogue panel to a line from a speaker. */
export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
  state.note = '';
}

/** Set a short narration note under the dialogue line. */
export function narrate(state, note) {
  state.note = note;
}
