// Sound effects and soft background music made with WebAudio. No audio files, works offline.
// Effects use filtered noise for a dice rattle, a snake hiss and a dhol beat.
let ctx;
let master;
let noiseBuf;
let enabled = true;
let musicOn = true;

export const setSoundEnabled = (v) => { enabled = !!v; };
export const isSoundEnabled = () => enabled;

function ac() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, delay = 0, bend = 0, out) {
  try {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    const t = c.currentTime + delay;
    o.frequency.setValueAtTime(freq, t);
    if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * bend), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out || master);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* audio unavailable */ }
}

function noise(dur, vol, delay = 0, filter = 'bandpass', f1 = 2000, f2 = f1, q = 1.2) {
  try {
    const c = ac();
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bq = c.createBiquadFilter();
    bq.type = filter;
    bq.Q.value = q;
    const g = c.createGain();
    const t = c.currentTime + delay;
    bq.frequency.setValueAtTime(f1, t);
    bq.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bq).connect(g).connect(master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  } catch { /* audio unavailable */ }
}

const dhol = (delay, low = true) => {
  if (low) tone(95, 0.32, 'sine', 0.35, delay, 0.55);
  noise(0.06, low ? 0.12 : 0.22, delay, 'bandpass', low ? 900 : 2600, low ? 600 : 1800, 1.5);
};

const play = (fn) => (...a) => { if (enabled) fn(...a); };

export const sfx = {
  dice: play(() => {
    for (let i = 0; i < 7; i++) noise(0.045, 0.22 - i * 0.02, i * 0.085 + Math.random() * 0.02, 'bandpass', 3200 + Math.random() * 1500, 2400, 2.5);
  }),
  land: play(() => { tone(180, 0.12, 'sine', 0.2, 0, 0.6); noise(0.05, 0.12, 0, 'lowpass', 1200, 400); }),
  step: play(() => tone(620, 0.06, 'triangle', 0.07, 0, 1.25)),
  tick: play(() => tone(1400, 0.04, 'square', 0.04)),
  ladder: play(() => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, i * 0.08))),
  snake: play(() => {
    noise(0.9, 0.2, 0, 'highpass', 5000, 2500, 0.8); // hiss
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, 'sawtooth', 0.05, 0.25 + i * 0.12, 0.9));
  }),
  shield: play(() => { tone(880, 0.3, 'sine', 0.14, 0, 1.5); tone(1320, 0.35, 'triangle', 0.08, 0.08); noise(0.2, 0.06, 0, 'highpass', 6000, 8000); }),
  correct: play(() => [660, 880, 1175].forEach((f, i) => tone(f, 0.16, 'sine', 0.15, i * 0.09))),
  wrong: play(() => tone(220, 0.35, 'triangle', 0.12, 0, 0.7)),
  coin: play(() => { tone(1568, 0.08, 'square', 0.05); tone(2093, 0.18, 'square', 0.05, 0.07); }),
  win: play(() => {
    // Dhol beat then a rising fanfare.
    [0, 0.18, 0.36, 0.45, 0.6].forEach((d, i) => dhol(d, i % 2 === 0));
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, 0.75 + i * 0.13));
  })
};

// ---------- Immunity Buddy voices and Mystery Box ----------
const PET_VOICE = {
  meow: () => { tone(620, 0.18, 'triangle', 0.18, 0, 1.4); tone(880, 0.32, 'triangle', 0.16, 0.15, 0.6); },
  woof: () => [0, 0.22].forEach((d) => { noise(0.1, 0.22, d, 'lowpass', 900, 300); tone(230, 0.14, 'square', 0.1, d, 0.6); }),
  moo: () => tone(150, 0.85, 'sawtooth', 0.1, 0, 1.25),
  baa: () => [0, 0.08, 0.16].forEach((d, i) => tone(340 - i * 10, 0.22, 'sawtooth', 0.07, d, 0.95)),
  cluck: () => [0, 0.12, 0.24].forEach((d) => tone(520, 0.06, 'square', 0.09, d, 0.7)),
  squawk: () => { tone(1200, 0.25, 'sawtooth', 0.08, 0, 0.6); noise(0.2, 0.06, 0, 'bandpass', 2500, 1500); },
  boing: () => tone(200, 0.45, 'sine', 0.2, 0, 3),
  heehaw: () => { tone(700, 0.3, 'sawtooth', 0.08, 0, 0.8); tone(300, 0.4, 'sawtooth', 0.1, 0.3, 1.2); },
  roar: () => { noise(0.9, 0.3, 0, 'lowpass', 700, 150, 1); tone(110, 0.9, 'sawtooth', 0.14, 0, 0.7); },
  trumpet: () => { tone(440, 0.6, 'sawtooth', 0.12, 0, 1.5); tone(660, 0.4, 'square', 0.05, 0.05, 1.3); },
  chatter: () => [0, 1, 2, 3, 4, 5].forEach((i) => tone(i % 2 ? 1100 : 900, 0.05, 'square', 0.06, i * 0.07)),
  bleat: () => [0, 0.08].forEach((d) => tone(520, 0.2, 'sawtooth', 0.07, d, 0.9)),
  growl: () => { noise(0.6, 0.22, 0, 'lowpass', 400, 200); tone(90, 0.6, 'sawtooth', 0.11, 0, 0.9); },
  neigh: () => [0, 1, 2, 3].forEach((i) => tone(950 - i * 120, 0.12, 'sawtooth', 0.07, i * 0.09, 0.9)),
  hum: () => tone(180, 0.6, 'sine', 0.12, 0, 1.1),
  squeak: () => [0, 0.15].forEach((d) => tone(1500, 0.12, 'sine', 0.12, d, 1.3)),
  blub: () => [0, 1, 2].forEach((i) => tone(300, 0.12, 'sine', 0.15, i * 0.14, 2.2)),
  ribbit: () => { tone(220, 0.12, 'square', 0.09, 0, 1.2); tone(180, 0.18, 'square', 0.09, 0.15, 1.3); },
  quack: () => [0, 0.2].forEach((d) => tone(600, 0.15, 'sawtooth', 0.1, d, 0.6)),
  click: () => [0, 1, 2, 3, 4].forEach((i) => tone(3000, 0.02, 'square', 0.05, i * 0.05)),
  honk: () => tone(350, 0.3, 'sawtooth', 0.11, 0, 1.1),
  hoot: () => { tone(380, 0.3, 'sine', 0.18, 0, 0.9); tone(340, 0.45, 'sine', 0.18, 0.4, 0.9); },
  chirp: () => { tone(2200, 0.08, 'sine', 0.12, 0, 1.4); tone(2600, 0.08, 'sine', 0.12, 0.12, 1.3); },
  screech: () => { tone(1800, 0.5, 'sawtooth', 0.07, 0, 0.6); noise(0.4, 0.05, 0, 'highpass', 4000, 3000); },
  coo: () => { tone(400, 0.2, 'sine', 0.15, 0, 0.8); tone(350, 0.35, 'sine', 0.15, 0.25, 0.85); },
  kuhu: () => { tone(700, 0.25, 'sine', 0.16, 0, 1.3); tone(900, 0.4, 'sine', 0.16, 0.3, 1.2); },
  magic: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.08)),
  beep: () => { tone(880, 0.1, 'square', 0.07); tone(660, 0.1, 'square', 0.07, 0.12); tone(990, 0.15, 'square', 0.07, 0.24); },
  snore: () => [0, 0.9].forEach((d) => noise(0.6, 0.06, d, 'lowpass', 300, 600))
};

export const petSound = (kind) => { if (enabled) (PET_VOICE[kind] || PET_VOICE.magic)(); };

const BOX_CHIME = { common: [660, 880], rare: [660, 880, 1175], epic: [523, 784, 1047, 1319], legendary: [523, 659, 784, 1047, 1319, 1568] };
export const boxSfx = {
  shake: play(() => [0, 0.18, 0.36].forEach((d) => noise(0.08, 0.12, d, 'bandpass', 1200, 900, 2))),
  open: play((rarity = 'common') => {
    noise(0.5, 0.08, 0, 'highpass', 2000, 6000, 0.7);
    (BOX_CHIME[rarity] || BOX_CHIME.common).forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, 0.15 + i * 0.09));
  }),
  hatch: play(() => { noise(0.12, 0.15, 0, 'bandpass', 3000, 2000, 3); [784, 988, 1175].forEach((f, i) => tone(f, 0.25, 'sine', 0.12, 0.15 + i * 0.1)); })
};

// ---------- Soft background music ----------
// A gentle pentatonic loop. Each level uses a different key and tempo.
const KEYS = { 1: 261.6, 2: 293.7, 3: 329.6, 4: 349.2 };
const TEMPO = { 1: 92, 2: 100, 3: 108, 4: 116 };
const PATTERN = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2];
const BASS = [0, 0, 5, 5, 7, 7, 5, 5];
let musicTimer = null;
let musicGain = null;
let step = 0;

export const setMusicEnabled = (v) => {
  musicOn = !!v;
  if (!musicOn) stopMusic();
};

export function startMusic(level = 1) {
  if (!musicOn) return;
  stopMusic();
  try {
    const c = ac();
    musicGain = c.createGain();
    musicGain.gain.value = 0.0001;
    musicGain.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 1.5);
    musicGain.connect(master);
  } catch { return; }
  const root = KEYS[level] || KEYS[1];
  const beat = 60 / (TEMPO[level] || 96) / 2;
  step = 0;
  musicTimer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const n = PATTERN[step % PATTERN.length];
    tone(root * 2 ** (n / 12), beat * 1.8, 'triangle', 0.05, 0, 0, musicGain);
    if (step % 2 === 0) tone((root / 2) * 2 ** (BASS[(step / 2) % BASS.length] / 12), beat * 3.6, 'sine', 0.07, 0, 0, musicGain);
    step += 1;
  }, beat * 1000);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  if (musicGain && ctx) {
    const g = musicGain;
    try {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value || 0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      setTimeout(() => g.disconnect(), 500);
    } catch { /* ignore */ }
  }
  musicGain = null;
}
