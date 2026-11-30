// Read questions and facts aloud. Native text-to-speech in the APK, Web Speech in a browser.
// Works offline when the phone has the language's voice installed.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { embedded, post, request } from './host.js';

const LOCALE = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
const native = Capacitor.isNativePlatform();

export function stopSpeaking() {
  if (embedded) { post('stopSpeak'); return; }
  try {
    if (native) TextToSpeech.stop().catch(() => {});
    else if (window.speechSynthesis) window.speechSynthesis.cancel();
  } catch { /* ignore */ }
}

export function speak(text, lang = 'en') {
  if (!text) return;
  stopSpeaking();
  const locale = LOCALE[lang] || LOCALE.en;
  if (embedded) { post('speak', { text, lang: locale }); return; }
  try {
    if (native) {
      TextToSpeech.speak({ text, lang: locale, rate: 0.92, pitch: 1, volume: 1, category: 'playback' }).catch(() => {});
      return;
    }
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale;
    u.rate = 0.92;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith(locale.slice(0, 2)));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch { /* speech unavailable */ }
}

// True when the phone can speak this language.
export async function canSpeak(lang) {
  const locale = LOCALE[lang] || LOCALE.en;
  if (embedded) return !!(await request('canSpeak', { lang: locale }));
  try {
    if (native) return (await TextToSpeech.isLanguageSupported({ lang: locale })).supported;
    if (!window.speechSynthesis) return false;
    let voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      await new Promise((r) => setTimeout(r, 400));
      voices = window.speechSynthesis.getVoices();
    }
    return voices.some((v) => v.lang?.toLowerCase().startsWith(locale.slice(0, 2)));
  } catch {
    return false;
  }
}
