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
