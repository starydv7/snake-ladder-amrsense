// Native side of the AMRsense Snake & Ladder game bridge.
// The game (inside a WebView) sends JSON messages; this file does the native work:
// saving (AsyncStorage), vibration, read-aloud (react-native-tts), sharing (react-native-share)
// and closing the game.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Vibration } from 'react-native';
import Share from 'react-native-share';
import Tts from 'react-native-tts';

export type AmrGameLanguage = 'en' | 'hi' | 'kn';

/** Every game key in AsyncStorage starts with this prefix. */
export const AMR_GAME_STORAGE_PREFIX = 'amrsense-snl';

type Incoming =
  | { type: 'store'; key: string; value: string | null }
  | { type: 'haptic'; pattern: number[] }
  | { type: 'speak'; text: string; lang: string }
  | { type: 'stopSpeak' }
  | { type: 'canSpeak'; id: number; lang: string }
  | { type: 'share'; id: number; dataUrl: string; filename: string; text: string }
  | { type: 'gameResult'; clientGameId: string; points: number; won: boolean }
  | { type: 'exit' };

export interface BridgeHandlers {
  /** Sends a reply back to the game for a request with an id. */
  reply: (id: number, value: unknown) => void;
  /** Called when the game wants to close. */
  onExit: () => void;
  /** Called once per finished game with the logged-in player's points and win. */
  onResult: (r: { clientGameId: string; points: number; won: boolean }) => void;
}

const LOCALE = /^[a-z]{2}-[A-Z]{2}$/;

// Messages come from our own bundled page, but they are still checked before use.
export function parseGameMessage(data: string): Incoming | null {
  try {
    const m = JSON.parse(data);
    if (!m || m.source !== 'amrsense-game' || typeof m.type !== 'string') return null;
    switch (m.type) {
      case 'store':
        return typeof m.key === 'string' && m.key.startsWith(AMR_GAME_STORAGE_PREFIX) && (m.value === null || typeof m.value === 'string') ? m : null;
      case 'haptic':
        return Array.isArray(m.pattern) && m.pattern.length <= 12 && m.pattern.every((n: unknown) => typeof n === 'number') ? m : null;
      case 'speak':
        return typeof m.text === 'string' && m.text.length <= 4000 && typeof m.lang === 'string' && LOCALE.test(m.lang) ? m : null;
      case 'canSpeak':
        return typeof m.id === 'number' && typeof m.lang === 'string' && LOCALE.test(m.lang) ? m : null;
      case 'share':
        return typeof m.id === 'number' && typeof m.dataUrl === 'string' && m.dataUrl.startsWith('data:image/png;base64,') &&
          typeof m.filename === 'string' && typeof m.text === 'string' ? m : null;
      case 'gameResult':
        return typeof m.clientGameId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(m.clientGameId) &&
          Number.isInteger(m.points) && m.points >= 0 && m.points <= 100000 && typeof m.won === 'boolean' ? m : null;
      case 'stopSpeak':
      case 'exit':
        return m;
      default:
        return null;
    }
  } catch {
    return null;
  }
}

/** Reads all saved game data so it can be handed to the page before it starts. */
export async function loadGameStore(): Promise<Record<string, string>> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(AMR_GAME_STORAGE_PREFIX));
  const pairs = await AsyncStorage.multiGet(keys);
  const out: Record<string, string> = {};
  for (const [k, v] of pairs) if (v != null) out[k] = v;
  return out;
}

/** Removes all saved game progress (for example on logout). */
export async function clearAmrGameData(): Promise<void> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(AMR_GAME_STORAGE_PREFIX));
  if (keys.length) await AsyncStorage.multiRemove(keys);
}

function vibrate(pattern: number[]) {
  const p = pattern.map((n) => Math.max(0, Math.min(1000, Math.round(n))));
  if (Platform.OS === 'android') {
    // The game uses web timing (vibrate, pause, vibrate...). Android patterns start with a pause.
    Vibration.vibrate(p.length === 1 ? p[0] : [0, ...p]);
  } else if (Math.max(...p) >= 30) {
    // iOS has one fixed-length vibration; skip the tiny "step" taps so it does not buzz on every square.
    Vibration.vibrate();
  }
}

let ttsReady: Promise<unknown> | null = null;
const ready = () => (ttsReady ??= Tts.getInitStatus().catch(() => null));

async function speak(text: string, lang: string) {
  await ready();
  try {
    await Tts.stop();
    await Tts.setDefaultLanguage(lang);
  } catch {
    /* language not installed: the phone's default voice is used */
  }
  Tts.speak(text);
}

export function stopGameSpeech() {
  try {
    Tts.stop();
  } catch {
    /* nothing to stop */
  }
}

async function canSpeak(lang: string): Promise<boolean> {
  await ready();
  try {
    const voices = await Tts.voices();
    const code = lang.slice(0, 2).toLowerCase();
    return voices.some((v) => v.language?.toLowerCase().startsWith(code) && !v.notInstalled);
  } catch {
    return false;
  }
}

async function share(dataUrl: string, filename: string, text: string): Promise<'shared' | 'cancelled' | 'failed'> {
  try {
    const r = await Share.open({
      title: 'AMRsense',
      message: text,
      url: dataUrl,
      type: 'image/png',
      filename: filename.replace(/\.png$/i, ''),
      failOnCancel: false
    });
    return r?.dismissedAction ? 'cancelled' : 'shared';
  } catch {
    return 'failed';
  }
}

/** Handles one message from the game WebView. */
export function handleGameMessage(data: string, h: BridgeHandlers) {
  const m = parseGameMessage(data);
  if (!m) return;
  switch (m.type) {
    case 'store':
      if (m.value === null) AsyncStorage.removeItem(m.key).catch(() => {});
      else AsyncStorage.setItem(m.key, m.value).catch(() => {});
      break;
    case 'haptic':
      vibrate(m.pattern);
      break;
    case 'speak':
      speak(m.text, m.lang);
      break;
    case 'stopSpeak':
      stopGameSpeech();
      break;
    case 'canSpeak':
      canSpeak(m.lang).then((ok) => h.reply(m.id, ok));
      break;
    case 'share':
      share(m.dataUrl, m.filename, m.text).then((r) => h.reply(m.id, r));
      break;
    case 'gameResult':
      h.onResult({ clientGameId: m.clientGameId, points: m.points, won: m.won });
      break;
    case 'exit':
      h.onExit();
      break;
  }
}
