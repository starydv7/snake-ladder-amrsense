import { embedded, hostGet, hostSet } from './host.js';

// Offline persistence. IndexedDB is the main store; localStorage is a synchronous
// backup so the last committed state survives the app being killed mid-write.
const DB = 'amrsense-snl';
const STORE = 'kv';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no idb'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function idbSet(key, value) {
  const db = await openDB();
  await new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite');
    if (value === undefined) tx.objectStore(STORE).delete(key);
    else tx.objectStore(STORE).put(value, key);
    tx.oncomplete = res;
    tx.onerror = () => rej(tx.error);
  });
}

async function idbGet(key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const r = db.transaction(STORE).objectStore(STORE).get(key);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

function lsSet(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(DB + key);
    else localStorage.setItem(DB + key, JSON.stringify(value));
  } catch { /* storage full or blocked */ }
}

function lsGet(key) {
  try {
    const v = localStorage.getItem(DB + key);
    return v ? JSON.parse(v) : undefined;
  } catch {
    return undefined;
  }
}

async function set(key, value) {
  if (embedded) { hostSet(DB + key, value); return; } // inside the AMRsense app: saved in AsyncStorage
  lsSet(key, value);
  try { await idbSet(key, value); } catch { /* localStorage already has it */ }
}

async function get(key) {
  if (embedded) return hostGet(DB + key);
  let a;
  try { a = await idbGet(key); } catch { /* ignore */ }
  const b = lsGet(key);
  if (a && b) return (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
  return a || b;
}

export const saveGame = (state) => set('current', state);
export const loadGame = () => get('current');
export const clearGame = () => set('current', undefined);

// Questions already shown in earlier games, so each new game starts with fresh ones.
export const saveSeen = (ids) => set('seen', { ids, updatedAt: Date.now() });
export const loadSeen = async () => ((await get('seen')) || {}).ids || [];


// maxLevel: highest level the user can play. completed: highest level finished (drives rewards).
// stars: best stars per level, e.g. { 1: 3, 2: 2 }.
export const saveProgress = ({ maxLevel, completed, stars }) => set('progress', { maxLevel, completed, stars: stars || {}, updatedAt: Date.now() });
export const loadProgress = async () => {
  const p = (await get('progress')) || {};
  return { maxLevel: p.maxLevel || 1, completed: p.completed || 0, stars: p.stars || {} };
};

// App-level preferences (language, sound, accessibility). Game choices are never stored here.
export const savePrefs = (prefs) => set('prefs', { ...prefs, updatedAt: Date.now() });
export const loadPrefs = async () => (await get('prefs')) || null;

// AMR cards seen on this phone.
export const saveCards = (ids) => set('cards', { ids, updatedAt: Date.now() });
export const loadCards = async () => ((await get('cards')) || {}).ids || [];

// Daily question and streak.
export const saveDaily = (d) => set('daily', { ...d, updatedAt: Date.now() });
export const loadDaily = async () => (await get('daily')) || { last: null, streak: 0, best: 0, correct: null };

// Coins, boxes, collection and Immunity Buddies (repaired by sanitizeInventory on load).
export const saveInventory = (inv) => set('inventory', { ...inv, updatedAt: Date.now() });
export const loadInventory = async () => (await get('inventory')) || null;

// Classroom / health camp scoreboard (kept across games until reset).
export const saveCamp = (c) => set('camp', { ...c, updatedAt: Date.now() });
export const loadCamp = async () => (await get('camp')) || { games: 0, teams: {} };

export async function addResult(record) {
  const list = (await get('results')) || [];
  if (list.some((r) => r.gameId === record.gameId)) return; // never record twice
  await set('results', [record, ...list].slice(0, 30));
}
export const loadResults = async () => (await get('results')) || [];
