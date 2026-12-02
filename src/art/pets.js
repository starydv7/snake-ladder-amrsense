// SVG artwork for the 45 Immunity Buddies, drawn from one chibi template (100 x 100 box).
// Each pet = template + ears + mouth + extras from src/data/pets.js.
// Stages add size and accessories: Baby (small) -> Young (party cap) -> Strong (scarf, glow) -> Champion (crown, gold aura).
import { PET_BY_ID } from '../data/pets.js';

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt / 100) * 255)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const INK = '#2b1d14';

function back(x, c, b) {
  let s = '';
  if (x.includes('glow')) s += `<circle cx="50" cy="58" r="46" fill="url(#pglow)"/>`;
  if (x.includes('goldGlow')) {
    s += `<circle cx="50" cy="58" r="46" fill="url(#pgold)"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M50 58 L${(50 + 48 * Math.cos((i * Math.PI) / 6)).toFixed(1)} ${(58 + 48 * Math.sin((i * Math.PI) / 6)).toFixed(1)}" stroke="#ffe082" stroke-width="2" opacity=".5"/>`;
  }
  if (x.includes('tailFan')) {
    for (let i = -4; i <= 4; i++) {
      const a = (i * 17 * Math.PI) / 180;
      const fx = 50 + 40 * Math.sin(a);
      const fy = 66 - 40 * Math.cos(a);
      s += `<line x1="50" y1="70" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#2e7d32" stroke-width="3"/>`;
      s += `<ellipse cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="7" ry="9" fill="#2e7d32"/><ellipse cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="4" ry="5" fill="#00acc1"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="2.2" fill="#1a237e"/>`;
    }
  }
  if (x.includes('maneBig')) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      s += `<circle cx="${(50 + 25 * Math.cos(a)).toFixed(1)}" cy="${(44 + 25 * Math.sin(a)).toFixed(1)}" r="10" fill="${i % 2 ? '#b5581b' : '#c96a22'}"/>`;
    }
  }
  if (x.includes('wings')) s += `<ellipse cx="25" cy="74" rx="8" ry="14" fill="${shade(c, -14)}" transform="rotate(22 25 74)"/><ellipse cx="75" cy="74" rx="8" ry="14" fill="${shade(c, -14)}" transform="rotate(-22 75 74)"/>`;
  if (x.includes('wingsDragon')) s += `<path d="M30 66 L6 44 L12 60 L4 62 L14 72 L8 78 L28 78 Z" fill="${shade(c, -18)}"/><path d="M70 66 L94 44 L88 60 L96 62 L86 72 L92 78 L72 78 Z" fill="${shade(c, -18)}"/>`;
  if (x.includes('leafWings')) s += `<path d="M30 68 C10 60 6 40 14 32 C24 40 30 52 30 68 Z" fill="#aed581" stroke="#558b2f" stroke-width="1.2"/><path d="M70 68 C90 60 94 40 86 32 C76 40 70 52 70 68 Z" fill="#aed581" stroke="#558b2f" stroke-width="1.2"/>`;
  if (x.includes('wingsFlame')) s += `<path d="M30 70 C14 66 8 50 10 38 C16 46 20 44 22 36 C26 48 32 50 30 70 Z" fill="#ffb74d"/><path d="M70 70 C86 66 92 50 90 38 C84 46 80 44 78 36 C74 48 68 50 70 70 Z" fill="#ffb74d"/><path d="M30 70 C20 66 16 56 18 48 C24 54 28 56 30 70 Z M70 70 C80 66 84 56 82 48 C76 54 72 56 70 70 Z" fill="#ff7043"/>`;
  if (x.includes('fins')) s += `<path d="M70 76 L90 64 L86 76 L90 88 Z" fill="${shade(c, -12)}"/><path d="M30 80 L18 86 L30 88 Z" fill="${shade(c, -12)}"/>`;
  if (x.includes('dorsal')) s += `<path d="M58 60 L72 46 L70 64 Z" fill="${shade(c, -12)}"/>`;
  if (x.includes('tentacles')) {
    for (let i = 0; i < 6; i++) {
      const x0 = 30 + i * 8;
      s += `<path d="M${x0} 84 q-3 6 0 9 q3 3 0 6" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    }
  }
  if (x.includes('claws')) s += `<path d="M24 70 L14 60 A7 7 0 1 1 26 58 L20 62 Z" fill="${shade(c, -10)}"/><path d="M76 70 L86 60 A7 7 0 1 0 74 58 L80 62 Z" fill="${shade(c, -10)}"/>`;
  if (x.includes('flippers')) s += `<ellipse cx="26" cy="80" rx="5" ry="11" fill="${shade(c, -12)}" transform="rotate(40 26 80)"/><ellipse cx="74" cy="80" rx="5" ry="11" fill="${shade(c, -12)}" transform="rotate(-40 74 80)"/>`;
  return s;
}

function ears(type, c, b) {
  const d = shade(c, -14);
  switch (type) {
    case 'cat': return `<path d="M30 32 L27 12 L45 25 Z" fill="${c}"/><path d="M70 32 L73 12 L55 25 Z" fill="${c}"/><path d="M32 28 L30 17 L41 25 Z" fill="#ffb3c1"/><path d="M68 28 L70 17 L59 25 Z" fill="#ffb3c1"/>`;
    case 'floppy': return `<ellipse cx="27" cy="46" rx="8" ry="15" fill="${d}" transform="rotate(18 27 46)"/><ellipse cx="73" cy="46" rx="8" ry="15" fill="${d}" transform="rotate(-18 73 46)"/>`;
    case 'side': return `<ellipse cx="25" cy="36" rx="10" ry="5.5" fill="${c}" transform="rotate(-25 25 36)"/><ellipse cx="75" cy="36" rx="10" ry="5.5" fill="${c}" transform="rotate(25 75 36)"/><ellipse cx="25" cy="36" rx="6" ry="3" fill="#ffc1cc" transform="rotate(-25 25 36)"/><ellipse cx="75" cy="36" rx="6" ry="3" fill="#ffc1cc" transform="rotate(25 75 36)"/>`;
    case 'long': return `<ellipse cx="40" cy="14" rx="5.5" ry="15" fill="${c}"/><ellipse cx="60" cy="14" rx="5.5" ry="15" fill="${c}"/><ellipse cx="40" cy="15" rx="2.8" ry="11" fill="#ffc1cc"/><ellipse cx="60" cy="15" rx="2.8" ry="11" fill="#ffc1cc"/>`;
    case 'round': return `<circle cx="31" cy="25" r="8.5" fill="${c}"/><circle cx="69" cy="25" r="8.5" fill="${c}"/><circle cx="31" cy="25" r="4.5" fill="${b}"/><circle cx="69" cy="25" r="4.5" fill="${b}"/>`;
    case 'roundBlack': return `<circle cx="31" cy="25" r="9" fill="#222"/><circle cx="69" cy="25" r="9" fill="#222"/>`;
    case 'big': return `<ellipse cx="22" cy="46" rx="15" ry="19" fill="${d}"/><ellipse cx="78" cy="46" rx="15" ry="19" fill="${d}"/><ellipse cx="22" cy="46" rx="9" ry="13" fill="#f3b6c3" opacity=".7"/><ellipse cx="78" cy="46" rx="9" ry="13" fill="#f3b6c3" opacity=".7"/>`;
    case 'monkey': return `<circle cx="26" cy="44" r="8" fill="${c}"/><circle cx="74" cy="44" r="8" fill="${c}"/><circle cx="26" cy="44" r="4.5" fill="${b}"/><circle cx="74" cy="44" r="4.5" fill="${b}"/>`;
    case 'frog': return `<circle cx="37" cy="27" r="10" fill="${c}"/><circle cx="63" cy="27" r="10" fill="${c}"/>`;
    case 'owl': return `<path d="M30 30 L28 14 L42 24 Z" fill="${d}"/><path d="M70 30 L72 14 L58 24 Z" fill="${d}"/>`;
    case 'antenna': return `<line x1="50" y1="22" x2="50" y2="9" stroke="#78909c" stroke-width="2.5"/><circle cx="50" cy="8" r="4" fill="#ff5252"/>`;
    case 'leaf': return `<path d="M50 22 C42 12 46 4 56 4 C58 12 56 18 50 22 Z" fill="#7cb342" stroke="#558b2f" stroke-width="1"/>`;
    default: return '';
  }
}

function headFront(x, c, b) {
  let s = '';
  if (x.includes('whiteFace')) s += `<ellipse cx="50" cy="48" rx="16" ry="15" fill="#fafafa"/>`;
  if (x.includes('faceMask')) s += `<ellipse cx="50" cy="48" rx="17" ry="15" fill="${b}"/>`;
  if (x.includes('eyePatches')) s += `<ellipse cx="40" cy="44" rx="7" ry="8.5" fill="#222" transform="rotate(25 40 44)"/><ellipse cx="60" cy="44" rx="7" ry="8.5" fill="#222" transform="rotate(-25 60 44)"/>`;
  if (x.includes('eyeRing')) s += `<ellipse cx="41" cy="44" rx="6.5" ry="6" fill="#fdd835"/><ellipse cx="59" cy="44" rx="6.5" ry="6" fill="#fdd835"/>`;
  if (x.includes('stripes')) s += `<path d="M50 22 V31 M43 23 L45 31 M57 23 L55 31 M28 44 L35 46 M28 51 L35 51 M72 44 L65 46 M72 51 L65 51" stroke="#222" stroke-width="2.6" stroke-linecap="round"/>`;
  if (x.includes('stripesLight')) s += `<path d="M50 22 V29 M44 23 L45.5 29 M56 23 L54.5 29" stroke="${shade(c, -25)}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (x.includes('spots')) s += `<ellipse cx="36" cy="31" rx="7" ry="5" fill="#333"/><ellipse cx="64" cy="38" rx="4" ry="3" fill="#333"/>`;
  if (x.includes('spotsBrown')) s += `<circle cx="38" cy="30" r="3.5" fill="#a0522d"/><circle cx="62" cy="31" r="3" fill="#a0522d"/><circle cx="31" cy="52" r="2.6" fill="#a0522d"/><circle cx="69" cy="52" r="2.6" fill="#a0522d"/>`;
  if (x.includes('spotEye')) s += `<ellipse cx="59" cy="43" rx="8" ry="7" fill="${shade(c, -18)}"/>`;
  if (x.includes('mane')) s += `<path d="M42 22 Q46 12 50 20 Q54 11 58 22 Z" fill="#333"/>`;
  if (x.includes('rainbowMane')) s += `<path d="M38 24 Q40 10 48 18 Z" fill="#ef5350"/><path d="M44 22 Q48 8 54 18 Z" fill="#ffca28"/><path d="M52 20 Q58 8 62 22 Z" fill="#42a5f5"/><path d="M58 24 Q66 14 66 28 Z" fill="#ab47bc"/>`;
  if (x.includes('hornsSmall')) s += `<path d="M38 24 Q35 14 40 12 Q41 18 43 23 Z" fill="#f5e6c8" stroke="#bfa77a" stroke-width=".8"/><path d="M62 24 Q65 14 60 12 Q59 18 57 23 Z" fill="#f5e6c8" stroke="#bfa77a" stroke-width=".8"/>`;
  if (x.includes('hornsCurl')) s += `<path d="M38 25 C30 20 30 10 38 10 C42 10 42 16 38 16" fill="none" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/><path d="M62 25 C70 20 70 10 62 10 C58 10 58 16 62 16" fill="none" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/>`;
  if (x.includes('hornsBig')) s += `<path d="M32 30 C18 30 12 18 18 10 C20 20 28 22 36 24 Z" fill="#d7ccc8" stroke="#8d6e63"/><path d="M68 30 C82 30 88 18 82 10 C80 20 72 22 64 24 Z" fill="#d7ccc8" stroke="#8d6e63"/>`;
  if (x.includes('antlers')) s += `<path d="M40 24 L34 8 M36 14 L28 10 M35 11 L38 4 M60 24 L66 8 M64 14 L72 10 M65 11 L62 4" stroke="#8d6e63" stroke-width="2.8" stroke-linecap="round"/>`;
  if (x.includes('ossicones')) s += `<path d="M42 24 V12 M58 24 V12" stroke="${shade(c, -20)}" stroke-width="3"/><circle cx="42" cy="11" r="3.2" fill="#a0522d"/><circle cx="58" cy="11" r="3.2" fill="#a0522d"/>`;
  if (x.includes('comb')) s += `<path d="M42 24 Q42 14 47 17 Q49 10 53 16 Q57 12 58 22 Z" fill="#e53935"/>`;
  if (x.includes('crest')) s += `<path d="M50 22 L44 8 M50 22 V6 M50 22 L56 8" stroke="#1565c0" stroke-width="1.6"/><circle cx="44" cy="7" r="2.4" fill="#00acc1"/><circle cx="50" cy="5" r="2.4" fill="#00acc1"/><circle cx="56" cy="7" r="2.4" fill="#00acc1"/>`;
  if (x.includes('crestSmall')) s += `<path d="M46 23 Q48 12 53 14 Q52 18 54 22 Z" fill="${shade(c, -15)}"/>`;
  if (x.includes('horn')) s += `<path d="M46 22 L50 2 L54 22 Z" fill="#ffd54f" stroke="#c9a227" stroke-width="1"/><path d="M47.5 16 L52.5 14 M48.5 10 L51.5 9" stroke="#c9a227" stroke-width="1"/>`;
  if (x.includes('flameCrest')) s += `<path d="M42 24 C40 14 46 12 46 6 C50 12 52 8 54 4 C56 12 60 14 58 24 Z" fill="#ffca28"/><path d="M46 24 C46 18 50 16 50 12 C52 16 54 18 54 24 Z" fill="#ff7043"/>`;
  if (x.includes('ninjaBand')) s += `<rect x="25" y="37" width="50" height="14" rx="6" fill="#c62828"/><path d="M74 42 L88 36 M74 46 L86 50" stroke="#c62828" stroke-width="4" stroke-linecap="round"/>`;
  return s;
}

function eyes(a, x, sleeping, stage) {
  const fr = a.ears === 'frog';
  const st = x.includes('eyeStalks');
  const y = fr ? 27 : st ? 16 : 44;
  let s = '';
  if (st) s += `<path d="M42 24 L40 18 M58 24 L60 18" stroke="${shade(a.c, -15)}" stroke-width="2.5"/>`;
  if (sleeping) {
    return s + `<path d="M36 ${y + 1} Q41 ${y + 5} 46 ${y + 1} M54 ${y + 1} Q59 ${y + 5} 64 ${y + 1}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }
  if (a.mouth === 'robot') {
    return s + `<rect x="34" y="${y - 5}" width="13" height="10" rx="3" fill="#263238"/><rect x="53" y="${y - 5}" width="13" height="10" rx="3" fill="#263238"/><rect x="37" y="${y - 2.5}" width="7" height="5" rx="1.5" fill="#4dd0e1"/><rect x="56" y="${y - 2.5}" width="7" height="5" rx="1.5" fill="#4dd0e1"/>`;
  }
  if (x.includes('bigEyes')) {
    return s + `<circle cx="40" cy="${y}" r="8.5" fill="#fff"/><circle cx="60" cy="${y}" r="8.5" fill="#fff"/><circle cx="40" cy="${y}" r="5.5" fill="#ff9800"/><circle cx="60" cy="${y}" r="5.5" fill="#ff9800"/><circle cx="40" cy="${y}" r="3" fill="#111"/><circle cx="60" cy="${y}" r="3" fill="#111"/><circle cx="38.5" cy="${y - 1.5}" r="1.2" fill="#fff"/><circle cx="58.5" cy="${y - 1.5}" r="1.2" fill="#fff"/>`;
  }
  const pupil = x.includes('redEyes') ? '#c62828' : '#1b1b1b';
  const white = x.includes('eyePatches') || x.includes('ninjaBand') ? '#fff' : '#fff';
  const r = fr ? 4.5 : 4.8;
  s += `<ellipse cx="41" cy="${y}" rx="${r}" ry="${r + 0.6}" fill="${white}"/><ellipse cx="59" cy="${y}" rx="${r}" ry="${r + 0.6}" fill="${white}"/>`;
  s += `<circle cx="41.6" cy="${y + 0.8}" r="3.1" fill="${pupil}"/><circle cx="59.6" cy="${y + 0.8}" r="3.1" fill="${pupil}"/>`;
  s += `<circle cx="40.4" cy="${y - 0.8}" r="1.2" fill="#fff"/><circle cx="58.4" cy="${y - 0.8}" r="1.2" fill="#fff"/>`;
  if (stage >= 2) s += `<path d="M43 ${y + 2} l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.7-1.2.7.3-1.3-1-.9 1.3-.2z M61 ${y + 2} l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.7-1.2.7.3-1.3-1-.9 1.3-.2z" fill="#fff"/>`;
  return s;
}

function mouth(type, c, b, sleeping) {
  switch (type) {
    case 'cat': return `<path d="M48.3 50 L51.7 50 L50 52.2 Z" fill="#ff8a9b"/><path d="M46 53.5 Q48 56.5 50 53.5 Q52 56.5 54 53.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
    case 'dog': return `<ellipse cx="50" cy="51" rx="3.8" ry="2.7" fill="#2b2b2b"/><path d="M50 53.5 V55.5 M45.5 55 Q50 59.5 54.5 55" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>${sleeping ? '' : '<ellipse cx="50" cy="58.6" rx="2.4" ry="2.2" fill="#ff6f87"/>'}`;
    case 'smile': return `<path d="M44 53 Q50 59 56 53" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`;
    case 'smileWide': return `<path d="M34 50 Q50 64 66 50" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    case 'snout':
    case 'snoutDark': {
      const m = type === 'snoutDark' ? '#3a3a3a' : b;
      const n = type === 'snoutDark' ? '#000' : shade(m === '#ffffff' ? '#e0e0e0' : m, -35);
      return `<ellipse cx="50" cy="55" rx="12" ry="8" fill="${m}"/><circle cx="45.5" cy="54.5" r="1.7" fill="${n}"/><circle cx="54.5" cy="54.5" r="1.7" fill="${n}"/><path d="M46 59 Q50 61.5 54 59" fill="none" stroke="${n}" stroke-width="1.3" stroke-linecap="round"/>`;
    }
    case 'snoutSmall': return `<ellipse cx="50" cy="54" rx="8.5" ry="6.5" fill="${b}"/><ellipse cx="50" cy="51.5" rx="3.2" ry="2.3" fill="#2b2b2b"/><path d="M47.5 55.5 Q50 57.5 52.5 55.5" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
    case 'snoutLong': return `<ellipse cx="50" cy="56" rx="9.5" ry="5.5" fill="${b}"/><path d="M43.5 56 Q50 59.5 56.5 56" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    case 'trunk': return `<path d="M45.5 48 C43.5 58 45.5 67 52 72 C55.5 74 58.5 70.5 55.5 67.5 C51.5 63.5 52.5 58 54.5 48 Z" fill="${c}" stroke="${shade(c, -18)}" stroke-width="1"/><path d="M46.5 60 h6 M47.5 65 h5.5" stroke="${shade(c, -18)}" stroke-width="1"/>`;
    case 'beak': return `<path d="M44.5 50 L55.5 50 L50 58 Z" fill="#ffa726" stroke="#e65100" stroke-width=".8"/>`;
    case 'beakOrange': return `<path d="M44.5 50 L55.5 50 L50 58 Z" fill="#ff9800" stroke="#e65100" stroke-width=".8"/>`;
    case 'beakYellow': return `<path d="M44.5 50 L55.5 50 L50 58 Z" fill="#fdd835" stroke="#c49000" stroke-width=".8"/>`;
    case 'beakGreen': return `<path d="M44.5 50 L55.5 50 L50 58 Z" fill="#9ccc65" stroke="#558b2f" stroke-width=".8"/>`;
    case 'beakRed': return `<path d="M44 49 Q50 46.5 56 49 Q56.5 56 50 60.5 Q46.5 55 44 49 Z" fill="#e53935" stroke="#8e0000" stroke-width=".8"/>`;
    case 'beakHook': return `<path d="M44 49 Q50 46.5 56 49 Q57 56 51 60 Q52 55 47.5 53 Z" fill="#fbc02d" stroke="#8a6400" stroke-width=".8"/>`;
    case 'duckbill': return `<ellipse cx="50" cy="55" rx="10.5" ry="4.8" fill="#ff9800" stroke="#e65100" stroke-width=".8"/><path d="M42 55 h16" stroke="#e65100" stroke-width=".8"/>`;
    case 'robot': return `<rect x="42" y="54" width="16" height="6" rx="2" fill="#263238"/><rect x="44" y="55.5" width="3" height="3" fill="#69f0ae"/><rect x="48.5" y="55.5" width="3" height="3" fill="#69f0ae"/><rect x="53" y="55.5" width="3" height="3" fill="#69f0ae"/>`;
    default: return '';
  }
}

function front(x, c) {
  let s = '';
  if (x.includes('whiskers')) s += `<path d="M38 53 H27 M38 56 L28 59 M62 53 H73 M62 56 L72 59" stroke="${shade(c, -35)}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`;
  if (x.includes('beard')) s += `<path d="M46 63 Q50 74 54 63 Z" fill="#f5f0e6" stroke="#bdb2a0" stroke-width=".8"/>`;
  if (x.includes('teeth')) s += `<rect x="47.6" y="55" width="2.2" height="3.4" rx=".5" fill="#fff" stroke="#ccc" stroke-width=".4"/><rect x="50.2" y="55" width="2.2" height="3.4" rx=".5" fill="#fff" stroke="#ccc" stroke-width=".4"/>`;
  if (x.includes('tusks')) s += `<path d="M44 58 Q40 64 43 67" fill="none" stroke="#fffde7" stroke-width="3" stroke-linecap="round"/><path d="M56 58 Q60 64 57 67" fill="none" stroke="#fffde7" stroke-width="3" stroke-linecap="round"/>`;
  if (x.includes('comb')) s += `<path d="M49 58 Q50 64 52 58 Z" fill="#e53935"/>`;
  if (x.includes('bubbleShine')) s += `<ellipse cx="34" cy="34" rx="7" ry="4" fill="#fff" opacity=".85" transform="rotate(-35 34 34)"/><circle cx="68" cy="72" r="3" fill="#fff" opacity=".6"/>`;
  return s;
}

function bodyFront(x, c, b) {
  let s = '';
  if (x.includes('shell')) s += `<path d="M26 82 C26 56 74 56 74 82 Z" fill="#558b2f" stroke="#33691e" stroke-width="1.5"/><path d="M38 64 L50 60 L62 64 L60 76 H40 Z" fill="none" stroke="#33691e" stroke-width="1.3"/>`;
  if (x.includes('scales')) s += `<path d="M38 72 q3 3 6 0 q3 3 6 0 q3 3 6 0 M41 78 q3 3 6 0 q3 3 6 0" fill="none" stroke="${shade(c, -15)}" stroke-width="1.2"/>`;
  if (x.includes('bib')) s += `<ellipse cx="50" cy="68" rx="7" ry="5" fill="#3e2723"/>`;
  if (x.includes('neckSheen')) s += `<path d="M36 64 Q50 72 64 64 L64 68 Q50 76 36 68 Z" fill="#7e57c2" opacity=".75"/><path d="M38 68 Q50 74 62 68" stroke="#26a69a" stroke-width="2" fill="none" opacity=".8"/>`;
  if (x.includes('robotPanel')) s += `<rect x="40" y="70" width="20" height="13" rx="3" fill="#78909c"/><circle cx="45" cy="76.5" r="2" fill="#ff5252"/><circle cx="50" cy="76.5" r="2" fill="#ffeb3b"/><circle cx="55" cy="76.5" r="2" fill="#69f0ae"/>`;
  if (x.includes('shieldBadge')) s += `<path d="M50 68 L60 71 V77 C60 82 55 86 50 88 C45 86 40 82 40 77 V71 Z" fill="#12855f" stroke="#fff" stroke-width="1.2"/><path d="M48.5 73 h3 v3 h3 v3 h-3 v3 h-3 v-3 h-3 v-3 h3 z" fill="#fff"/>`;
  if (x.includes('syringe')) s += `<g transform="rotate(-30 50 78)"><rect x="42" y="75" width="14" height="5" rx="1.5" fill="#e3f2fd" stroke="#1565c0" stroke-width=".8"/><rect x="44" y="76" width="6" height="3" fill="#42a5f5"/><path d="M56 77.5 H62" stroke="#90a4ae" stroke-width="1"/><rect x="40" y="74" width="2" height="7" fill="#1565c0"/></g>`;
  if (x.includes('spotsLight')) s += `<circle cx="40" cy="70" r="1.8" fill="#fff" opacity=".85"/><circle cx="58" cy="68" r="1.6" fill="#fff" opacity=".85"/><circle cx="62" cy="76" r="1.6" fill="#fff" opacity=".85"/>`;
  if (x.includes('spots')) s += `<ellipse cx="62" cy="78" rx="6" ry="4" fill="#333"/>`;
  if (x.includes('spotsBrown')) s += `<circle cx="40" cy="74" r="3.5" fill="#a0522d"/><circle cx="58" cy="80" r="3" fill="#a0522d"/>`;
  return s;
}

function stageBits(stage, fy) {
  if (stage === 1) return `<g transform="translate(0 ${fy * 0.6})"><path d="M50 2 L41 22 L59 22 Z" fill="#42a5f5" stroke="#1565c0" stroke-width="1"/><circle cx="47" cy="15" r="1.6" fill="#ffeb3b"/><circle cx="52" cy="10" r="1.4" fill="#ff5252"/><circle cx="50" cy="2" r="3.2" fill="#ffeb3b"/></g>`;
  if (stage === 2) return `<path d="M30 62 Q50 72 70 62 L70 68 Q50 78 30 68 Z" fill="#e53935"/><path d="M60 69 L66 84 L58 82 Z" fill="#c62828"/>`;
  if (stage === 3) return `<path d="M50 62 Q50 72 50 72" fill="none"/><g transform="translate(0 ${fy * 0.6})"><path d="M33 22 L36 6 L43 15 L50 2 L57 15 L64 6 L67 22 Z" fill="#f5c542" stroke="#b8860b" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="12" r="2.4" fill="#e53935"/><circle cx="40" cy="16" r="1.6" fill="#43a047"/><circle cx="60" cy="16" r="1.6" fill="#1e88e5"/></g>`;
  return '';
}

const SCALE = [0.78, 0.88, 0.96, 1];

export function petSvg(id, stage = 0, sleeping = false) {
  const p = PET_BY_ID[id] || PET_BY_ID.cat;
  const a = p.art;
  const x = a.x || [];
  const shape = a.shape || (x.includes('bubbleShine') ? 'bubble' : 'chibi');
  const st = Math.max(0, Math.min(3, stage | 0));
  const fy = shape === 'drop' ? 14 : shape === 'bubble' ? 10 : 0;
  const headFill = x.includes('whiteHead') ? '#ffffff' : a.c;
  let body = '';
  if (shape === 'drop') {
    body = `<path d="M50 12 C62 30 78 46 78 64 C78 82 65 94 50 94 C35 94 22 82 22 64 C22 46 38 30 50 12 Z" fill="${a.c}" stroke="${shade(a.c, -18)}" stroke-width="1.2"/><ellipse cx="38" cy="48" rx="5" ry="9" fill="#fff" opacity=".55" transform="rotate(25 38 48)"/>`;
  } else if (shape === 'bubble') {
    body = `<circle cx="50" cy="58" r="36" fill="${a.c}" opacity=".75" stroke="#81d4fa" stroke-width="1.5"/><circle cx="50" cy="58" r="36" fill="url(#pbub)"/>`;
  } else {
    const noFeet = x.includes('fins') || x.includes('tentacles') || x.includes('shell');
    body = `${noFeet ? '' : `<ellipse cx="40" cy="91" rx="7" ry="4" fill="${shade(a.c, -16)}"/><ellipse cx="60" cy="91" rx="7" ry="4" fill="${shade(a.c, -16)}"/>`}
      <ellipse cx="50" cy="75" rx="23" ry="18" fill="${a.c}"/><ellipse cx="50" cy="79" rx="13.5" ry="10.5" fill="${a.b}"/>
      ${bodyFront(x, a.c, a.b)}
      ${ears(a.ears, a.c, a.b)}
      <circle cx="50" cy="44" r="23" fill="${headFill}"/>`;
  }
  const aura = st === 3 ? `<circle cx="50" cy="56" r="47" fill="url(#pgold)"/>` : st === 2 ? `<circle cx="50" cy="56" r="46" fill="url(#psoft)"/>` : '';
  const face = `<g transform="translate(0 ${fy})">
      ${headFront(x, a.c, a.b)}
      ${eyes(a, x, sleeping, st)}
      <circle cx="34.5" cy="52" r="3.6" fill="#ff6f6f" opacity=".3"/><circle cx="65.5" cy="52" r="3.6" fill="#ff6f6f" opacity=".3"/>
      ${mouth(a.mouth, a.c, a.b, sleeping)}
      ${front(x, a.c)}
    </g>`;
  const defs = `<defs>
    <radialGradient id="pglow"><stop offset=".5" stop-color="${a.c}" stop-opacity=".45"/><stop offset="1" stop-color="${a.c}" stop-opacity="0"/></radialGradient>
    <radialGradient id="pgold"><stop offset=".45" stop-color="#ffe082" stop-opacity=".75"/><stop offset="1" stop-color="#ffd54f" stop-opacity="0"/></radialGradient>
    <radialGradient id="psoft"><stop offset=".5" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="pbub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>`;
  const inner = `${aura}${back(x, a.c, a.b)}${body}${face}${shape === 'chibi' && st === 2 ? stageBits(2, fy) : ''}${st === 1 || st === 3 ? stageBits(st, fy) : ''}`;
  const s = SCALE[st];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs}<ellipse cx="50" cy="96" rx="24" ry="3.5" fill="#000" opacity=".12"/><g transform="translate(50 95) scale(${s}) translate(-50 -95)">${inner}</g></svg>`;
}

const cache = {};
export function petUri(id, stage = 0, sleeping = false) {
  const k = `${id}|${stage}|${sleeping ? 1 : 0}`;
  if (!cache[k]) cache[k] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(petSvg(id, stage, sleeping))}`;
  return cache[k];
}

// Silhouette for a pet not found yet.
export function petShadowUri(id) {
  const k = `${id}|shadow`;
  if (!cache[k]) {
    const svg = petSvg(id, 0, true).replace('<svg ', '<svg style="filter:brightness(0) opacity(.18)" ');
    cache[k] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  return cache[k];
}

const EGG = { common: ['#eceff1', '#b0bec5'], rare: ['#bbdefb', '#1e88e5'], epic: ['#e1bee7', '#8e24aa'], legendary: ['#fff3c4', '#e0a800'] };

// Egg that cracks a little more with each right answer.
export function eggUri(rarity = 'common', progress = 0, total = 3) {
  const k = `egg|${rarity}|${progress}`;
  if (!cache[k]) {
    const [f, d] = EGG[rarity] || EGG.common;
    const cracks = [
      '<path d="M40 44 L46 50 L42 56" stroke="#5d4037" stroke-width="1.6" fill="none"/>',
      '<path d="M58 38 L54 46 L60 52" stroke="#5d4037" stroke-width="1.6" fill="none"/>',
      '<path d="M44 66 L50 60 L56 66 L60 62" stroke="#5d4037" stroke-width="1.6" fill="none"/>'
    ].slice(0, Math.min(progress, total)).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><ellipse cx="50" cy="94" rx="22" ry="3.5" fill="#000" opacity=".12"/><path d="M50 10 C70 10 82 42 82 62 C82 82 68 92 50 92 C32 92 18 82 18 62 C18 42 30 10 50 10 Z" fill="${f}" stroke="${d}" stroke-width="2.5"/><circle cx="38" cy="40" r="5" fill="${d}" opacity=".45"/><circle cx="62" cy="58" r="6.5" fill="${d}" opacity=".45"/><circle cx="44" cy="74" r="4" fill="${d}" opacity=".45"/><ellipse cx="38" cy="28" rx="5" ry="9" fill="#fff" opacity=".6" transform="rotate(25 38 28)"/>${cracks}</svg>`;
    cache[k] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  return cache[k];
}
