// Bridge to the AMRsense React Native app.
// When the game runs inside the app's WebView, `window.ReactNativeWebView` exists and
// native features (storage, vibration, speech, share, exit) are done by the app.
// In a normal browser or the stand-alone APK this file does nothing.

const rn = typeof window !== 'undefined' ? window.ReactNativeWebView : null;

export const embedded = !!rn;

// Set by the app before the page loads: { language?: 'en'|'hi'|'kn', playerName?: string }
export const hostConfig = (typeof window !== 'undefined' && window.__AMRSENSE_CONFIG__) || {};

// Saved data handed over by the app (AsyncStorage) before the page loads: { key: jsonString }
const store = (typeof window !== 'undefined' && window.__AMRSENSE_STORE__) || {};

export function post(type, payload = {}) {
  if (!rn) return;
  try {
    rn.postMessage(JSON.stringify({ source: 'amrsense-game', type, ...payload }));
  } catch { /* app closed */ }
}

// Ask the app for something and wait for its reply (or null after a timeout).
let seq = 0;
const waiting = new Map();
export function request(type, payload = {}, timeoutMs = 5000) {
  if (!rn) return Promise.resolve(null);
  const id = ++seq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { waiting.delete(id); resolve(null); }, timeoutMs);
    waiting.set(id, (value) => { clearTimeout(timer); resolve(value); });
    post(type, { ...payload, id });
  });
}
if (rn) {
  window.__amrReply = (id, value) => {
    const done = waiting.get(id);
    if (done) { waiting.delete(id); done(value); }
  };
}

// Storage through the app (AsyncStorage). Reads come from the snapshot, writes go to the app.
export function hostGet(key) {
  const raw = store[key];
  if (raw == null) return undefined;
  try { return JSON.parse(raw); } catch { return undefined; }
}
export function hostSet(key, value) {
  if (value === undefined) delete store[key];
  else store[key] = JSON.stringify(value);
  post('store', { key, value: value === undefined ? null : store[key] });
}

// The game tells the app it wants to close.
export const exitToApp = () => post('exit');
