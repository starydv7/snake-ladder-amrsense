// Tiny translation helper. t('key', { name: 'Asha' }) fills {name}.
// Missing keys fall back to English, then to the key itself.
import en from './en.js';
import hi from './hi.js';
import kn from './kn.js';

export const DICTS = { en, hi, kn };
export const LANGS = [
  { id: 'en', native: 'English', sample: 'Play, learn and stop AMR' },
  { id: 'hi', native: 'हिन्दी', sample: 'खेलो, सीखो और AMR रोको' },
  { id: 'kn', native: 'ಕನ್ನಡ', sample: 'ಆಡಿ, ಕಲಿಯಿರಿ, AMR ತಡೆಯಿರಿ' }
];

let lang = 'en';

export function setLang(l) {
  lang = DICTS[l] ? l : 'en';
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
export const getLang = () => lang;

export function t(key, vars) {
  let s = DICTS[lang][key] ?? DICTS.en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}
