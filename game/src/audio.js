// audio.js — every sound of Warung Senja, made with WebAudio.
// No audio files: the radio's kroncong melody and the win chord are
// synthesized, so the game loads nothing over the network.

/** Lazy audio context, created on the first user gesture. */
let ctx = null;
let radioNodes = null;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A short tone: frequency, duration, type, volume and an optional delay. */
function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
  const ac = audio();
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Play a sound by key. */
export function play(key) {
  try {
    switch (key) {
      case 'click':
        tone(620, 0.06, 'triangle', 0.08);
        break;
      case 'pickup':
        tone(520, 0.09, 'sine', 0.12);
        tone(780, 0.12, 'sine', 0.12, 0.08);
        break;
      case 'pet':
        tone(300, 0.18, 'sine', 0.1);
        tone(380, 0.18, 'sine', 0.08, 0.1);
        break;
      case 'fill':
        tone(240, 0.12, 'sine', 0.1);
        tone(180, 0.2, 'sine', 0.1, 0.1);
        break;
      case 'light':
        // A warm major chord when the lantern catches.
        tone(261.6, 0.6, 'triangle', 0.1);
        tone(329.6, 0.6, 'triangle', 0.1, 0.05);
        tone(392.0, 0.8, 'triangle', 0.1, 0.1);
        break;
      case 'radio':
        tone(440, 0.15, 'sine', 0.1);
        tone(554.4, 0.15, 'sine', 0.1, 0.12);
        tone(659.3, 0.25, 'sine', 0.1, 0.24);
        break;
      case 'feed':
        // A low purr: a wobbling triangle wave.
        {
          const ac = audio();
          const t = ac.currentTime;
          const osc = ac.createOscillator();
          const lfo = ac.createOscillator();
          const lfoGain = ac.createGain();
          const gain = ac.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(90, t);
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(9, t);
          lfoGain.gain.setValueAtTime(25, t);
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
          lfo.connect(lfoGain).connect(osc.frequency);
          osc.connect(gain).connect(ac.destination);
          osc.start(t);
          lfo.start(t);
          osc.stop(t + 1.15);
          lfo.stop(t + 1.15);
        }
        break;
      case 'win':
        [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, i * 0.13));
        break;
      default:
        break;
    }
  } catch {
    // Sound is a garnish: a game with no audio still plays.
  }
}

/** A gentle kroncong-style melody the radio plays on a loop. */
const MELODY = [
  [392.0, 0.45], [0, 0.1], [440.0, 0.45], [0, 0.1], [523.3, 0.6], [0, 0.15],
  [493.9, 0.45], [0, 0.1], [440.0, 0.45], [0, 0.1], [392.0, 0.9], [0, 0.3],
  [329.6, 0.45], [0, 0.1], [392.0, 0.45], [0, 0.1], [440.0, 0.6], [0, 0.15],
  [523.3, 0.45], [0, 0.1], [493.9, 0.45], [0, 0.1], [440.0, 0.9], [0, 0.3],
];

/** Start the radio melody loop. Call again to restart it; stopRadio ends it. */
export function startRadio() {
  try {
    stopRadio();
    const ac = audio();
    const master = ac.createGain();
    master.gain.value = 0.05;
    master.connect(ac.destination);
    const notes = [];
    let t = ac.currentTime + 0.1;
    const step = () => {
      if (!radioNodes) return;
      for (const [freq, dur] of MELODY) {
        if (freq > 0) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(1, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(gain).connect(master);
          osc.start(t);
          osc.stop(t + dur + 0.05);
          notes.push(osc);
        }
        t += dur;
      }
      radioNodes.timer = window.setTimeout(step, (t - ac.currentTime) * 1000);
    };
    radioNodes = { master, notes, timer: 0 };
    step();
  } catch {
    // The radio stays silent rather than breaking the game.
  }
}

/** Stop the radio melody loop. */
export function stopRadio() {
  if (!radioNodes) return;
  try {
    window.clearTimeout(radioNodes.timer);
    radioNodes.master.disconnect();
  } catch {
    // Already stopped.
  }
  radioNodes = null;
}
