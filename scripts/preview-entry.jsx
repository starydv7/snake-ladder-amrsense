// TEMPORARY dev preview (deleted after the visual check).
import { createRoot } from 'react-dom/client';
import '../src/styles.css';
import '../src/styles-buddy.css';
import { FinishModal } from '../src/screens/EventScreens.jsx';
import { AppSettings } from '../src/screens/AppScreens.jsx';
import { setLang } from '../src/i18n/index.js';

const q = new URLSearchParams(location.search);
setLang(q.get('lang') || 'en');
const noop = () => {};
const prefs = { sound: false, music: false, haptics: false, readAloud: false, textSize: 'normal', shapes: false, reduceMotion: false, diceSkin: 'gold', boardTheme: 'classic' };
const player = { name: 'Asha', avatar: 'girl', color: 'pink', pet: 'lion', petStage: 2, acc: 'crown' };
const el = q.get('s') === 'settings'
  ? <AppSettings prefs={prefs} setPrefs={noop} completed={1} ownedDice={[]} onLanguage={noop} onBack={noop} />
  : <FinishModal pend={{ rank: 1, bonus: 50 }} player={player} canContinue onContinue={noop} readAloud={false} />;
createRoot(document.getElementById('root')).render(el);
if (q.get('s') === 'settings') setTimeout(() => (window.scrollTo(0, 900), document.body.scrollTop = 900), 1200);

setTimeout(() => { const d=document.createElement('div'); d.id='dbg'; d.style.cssText='position:fixed;left:0;bottom:0;z-index:99999;background:#000;color:#fff;font:14px monospace;padding:4px'; d.textContent='iw='+innerWidth+' sw='+document.documentElement.scrollWidth+' sy='+scrollY+' bt='+document.body.scrollTop+' h1op='+getComputedStyle(document.querySelector('h1')||document.body).opacity; document.body.appendChild(d); }, 2000);
