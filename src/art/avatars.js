// Consistent SVG artwork for avatars and mascots, drawn in a 100x100 box.
// Emoji look different on every phone; these look the same everywhere.
// To use designer artwork later, replace the strings in ART (same ids).

const SKIN = ['#f8d9bd', '#eebd93', '#d29a6c', '#a86f45', '#74482b'];

const neckBody = (skin, outfit) => `
  <rect x="43.5" y="58" width="13" height="14" rx="3" fill="${skin}"/>
  <rect x="43.5" y="58" width="13" height="14" rx="3" fill="#000" opacity=".12"/>
  <path d="M15 100 C15 78 31 68.5 50 68.5 C69 68.5 85 78 85 100 Z" fill="${outfit}"/>
  <path d="M15 100 C15 78 31 68.5 50 68.5 C69 68.5 85 78 85 100 Z" fill="url(#avShade)"/>`;

const face = (skin, brow = '#3b2416', ears = true) => `
  ${ears ? `<ellipse cx="30.5" cy="47" rx="4" ry="5" fill="${skin}"/><ellipse cx="69.5" cy="47" rx="4" ry="5" fill="${skin}"/>` : ''}
  <ellipse cx="50" cy="45" rx="20" ry="22" fill="${skin}"/>
  <path d="M38.5 40.5 Q42 38.5 45.5 40.5 M54.5 40.5 Q58 38.5 61.5 40.5" stroke="${brow}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="42" cy="47" rx="2.7" ry="3.3" fill="#2b1d14"/><ellipse cx="58" cy="47" rx="2.7" ry="3.3" fill="#2b1d14"/>
  <circle cx="43" cy="45.8" r=".95" fill="#fff"/><circle cx="59" cy="45.8" r=".95" fill="#fff"/>
  <circle cx="37.5" cy="54" r="3.6" fill="#ff6f6f" opacity=".25"/><circle cx="62.5" cy="54" r="3.6" fill="#ff6f6f" opacity=".25"/>
  <path d="M43.5 56 Q50 61.5 56.5 56" stroke="#8a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;

const H = {
  short: (c) => `<path d="M29.5 46 C27 25 39 17 51 17.5 C64 18 74 27 70.5 46 C68 36 61 30.5 50 30.5 C40 30.5 32.5 36 29.5 46 Z" fill="${c}"/>`,
  spiky: (c) => `<path d="M29.5 45 C28 27 37 18 50 18 C63 18 72 27 70.5 45 L67 34 L61 36.5 L56 31 L49 35 L43 30.5 L37 36.5 Z" fill="${c}"/>`,
  longBack: (c) => `<path d="M27 48 C25 24 40 15 51 15.5 C66 16 77 28 73 50 L75 74 C68 77 62 72 61 64 L39 64 C38 72 32 77 25 74 Z" fill="${c}"/>`,
  fringe: (c) => `<path d="M29.5 43 C30 27 40 20 51 20 C62 20 71 28 70.5 43 C64 34 56 30 47 32 C39 34 33 38 29.5 43 Z" fill="${c}"/>`,
  pigtails: (c) => `<circle cx="25" cy="44" r="8.5" fill="${c}"/><circle cx="75" cy="44" r="8.5" fill="${c}"/><circle cx="29" cy="36" r="3.4" fill="#ff5c8a"/><circle cx="71" cy="36" r="3.4" fill="#ff5c8a"/>`,
  bun: (c) => `<circle cx="50" cy="19" r="9" fill="${c}"/>`,
  sides: (c) => `<path d="M29.5 52 C27 40 29.5 33 33.5 31 L36 46 Z M70.5 52 C73 40 70.5 33 66.5 31 L64 46 Z" fill="${c}"/>`,
  beard: (c) => `<path d="M31 50 C32 66 40 73 50 73 C60 73 68 66 69 50 C66 58 60 62.5 50 62.5 C40 62.5 34 58 31 50 Z" fill="${c}"/>`,
  mustache: (c) => `<path d="M41 57.5 Q45.5 53 50 55.5 Q54.5 53 59 57.5 Q54.5 56 50 57 Q45.5 56 41 57.5 Z" fill="${c}"/>`
};

const A = {
  glasses: `<g fill="none" stroke="#3b2f2a" stroke-width="1.8"><circle cx="42" cy="47" r="5.6"/><circle cx="58" cy="47" r="5.6"/><path d="M47.6 47 h4.8"/></g>`,
  gradcap: `<path d="M50 10 L85 21.5 L50 33 L15 21.5 Z" fill="#26324a"/><rect x="36" y="23" width="28" height="9" rx="2" fill="#1b2438"/><path d="M80 22.5 V37" stroke="#f2c14e" stroke-width="2"/><circle cx="80" cy="38" r="2.6" fill="#f2c14e"/>`,
  stetho: `<path d="M38 70 C37 85 50 87 50 87 C50 87 63 85 62 70" fill="none" stroke="#37474f" stroke-width="2.4"/><circle cx="50" cy="89" r="3.8" fill="#b0bec5" stroke="#37474f" stroke-width="1.5"/>`,
  coat: (inner) => `<path d="M43 69 L50 83 L57 69 Z" fill="${inner}"/><path d="M50 83 L41 69.5 M50 83 L59 69.5 M50 83 V100" stroke="#cfd8dc" stroke-width="2" fill="none"/>`,
  farmerHat: `<ellipse cx="50" cy="27" rx="33" ry="7" fill="#d9a441"/><path d="M34 27 C35 13 65 13 66 27 Z" fill="#e8b85a"/><path d="M34.5 24 H65.5" stroke="#a5652a" stroke-width="2.6"/>`,
  mask: `<path fill="#c62828" fill-rule="evenodd" d="M32.5 44 Q50 37.5 67.5 44 L66.5 51.5 Q58 47.5 50 50.5 Q42 47.5 33.5 51.5 Z M39 47 a3 3.4 0 1 0 6 0 a3 3.4 0 1 0 -6 0 Z M55 47 a3 3.4 0 1 0 6 0 a3 3.4 0 1 0 -6 0 Z"/>`,
  cape: `<path d="M12 100 L23 72 C34 65 66 65 77 72 L88 100 Z" fill="#c62828"/>`,
  star: `<path d="M50 77 l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#ffd54f" stroke="#e0a800" stroke-width=".8"/>`,
  crown: `<path d="M30 27 L33.5 10 L42 20 L50 6 L58 20 L66.5 10 L70 27 Z" fill="#f5c542" stroke="#b8860b" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="16" r="2.6" fill="#e53935"/><circle cx="38" cy="21" r="1.8" fill="#43a047"/><circle cx="62" cy="21" r="1.8" fill="#1e88e5"/>`,
  medal: `<path d="M44 69 L50 80 L56 69" fill="#1e88e5"/><circle cx="50" cy="85" r="7" fill="#f5c542" stroke="#b8860b" stroke-width="1.5"/><path d="M50 81.5 l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#fff8e1"/>`,
  bindi: `<circle cx="50" cy="37.5" r="1.5" fill="#d32f2f"/>`,
  goggles: `<g><rect x="34" y="28" width="32" height="8" rx="4" fill="#4dd0e1" stroke="#00838f" stroke-width="1.5"/><path d="M50 28 v8" stroke="#00838f" stroke-width="1.5"/></g>`,
  cross: `<rect x="60" y="78" width="12" height="12" rx="2.5" fill="#fff"/><path d="M66 80.5 v7 M62.5 84 h7" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/>`,
  paw: `<g fill="#8d6e63"><ellipse cx="66" cy="87" rx="4" ry="3.4"/><circle cx="61.5" cy="82" r="1.7"/><circle cx="65" cy="80" r="1.7"/><circle cx="69" cy="80.5" r="1.7"/><circle cx="71.5" cy="83.5" r="1.6"/></g>`,
  sash: `<path d="M30 73 L63 100 L72 100 L39 70.5 Z" fill="#ffd54f" opacity=".95"/>`,
  book: `<rect x="56" y="80" width="18" height="13" rx="1.5" fill="#1e88e5"/><path d="M65 80 V93" stroke="#fff" stroke-width="1.2"/>`
};

// Builds a human bust. parts: { skin, hair, hairColor, outfit, back, front, extra }
function person({ skin, hair = [], hc = '#3b2416', outfit, back = '', front = '', extra = '', brow }) {
  const backHair = hair.filter((h) => h === 'longBack' || h === 'pigtails' || h === 'bun').map((h) => H[h](hc)).join('');
  const topHair = hair.filter((h) => !['longBack', 'pigtails', 'bun'].includes(h)).map((h) => H[h](hc)).join('');
  return back + backHair + neckBody(skin, outfit) + extra + face(skin, brow || hc) + topHair + front;
}

const hijab = (c, skin, outfit) => `
  <path d="M23.5 55 C21.5 26 37 12.5 50 12.5 C63 12.5 78.5 26 76.5 55 C75.5 75 64 83 50 83 C36 83 24.5 75 23.5 55 Z" fill="${c}"/>
  ${neckBody(skin, outfit)}
  <path d="M27 60 C31 76 42 81 50 81 C58 81 69 76 73 60 C73 78 63 87 50 89 C37 87 27 78 27 60 Z" fill="${c}"/>
  ${face(skin, '#3b2416', false)}
  <path d="M29.5 41 C31.5 26 42 20.5 50 20.5 C58 20.5 68.5 26 70.5 41 C64 31.5 57 28.5 50 28.5 C43 28.5 36 31.5 29.5 41 Z" fill="${c}"/>
  <path d="M29.5 41 C36 31.5 43 28.5 50 28.5 C57 28.5 64 31.5 70.5 41" stroke="#000" stroke-opacity=".15" stroke-width="1.4" fill="none"/>`;

const turban = `<path d="M28 42 C25 22 39 10.5 50 10.5 C61 10.5 75 22 72 42 C66 34 58 31 50 31 C42 31 34 34 28 42 Z" fill="#f08a24"/>
  <path d="M33 34 C40 22 60 20 68 33 M31 27 C42 15 60 15 69 26" stroke="#c4661a" stroke-width="2" fill="none"/><circle cx="50" cy="24" r="3" fill="#ffd54f"/>`;

function animal(id) {
  switch (id) {
    case 'tiger':
      return `<circle cx="27" cy="27" r="11" fill="#f08c1e"/><circle cx="73" cy="27" r="11" fill="#f08c1e"/>
        <circle cx="27" cy="27" r="5.5" fill="#ffd3a0"/><circle cx="73" cy="27" r="5.5" fill="#ffd3a0"/>
        <ellipse cx="50" cy="54" rx="34" ry="32" fill="#f39a2b"/>
        <path d="M50 23 l-4.5 10 h9 z M17 48 l11 3 -11 4z M83 48 l-11 3 11 4z M34 28 l5 9 3-8z M66 28 l-5 9 -3-8z M19 61 l9 1 -8 4z M81 61 l-9 1 8 4z" fill="#3a2414"/>
        <ellipse cx="50" cy="68" rx="19" ry="15" fill="#fff4e6"/>
        <ellipse cx="38" cy="50" rx="3.4" ry="4.2" fill="#2b1d14"/><ellipse cx="62" cy="50" rx="3.4" ry="4.2" fill="#2b1d14"/>
        <circle cx="39" cy="48.5" r="1.1" fill="#fff"/><circle cx="63" cy="48.5" r="1.1" fill="#fff"/>
        <path d="M44.5 61 h11 l-5.5 5.5 z" fill="#3a2414"/>
        <path d="M50 66.5 v3 M50 69.5 q-5 4.5 -8.5 0 M50 69.5 q5 4.5 8.5 0" stroke="#3a2414" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    case 'lion': {
      let mane = '';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        mane += `<circle cx="${(50 + 35 * Math.cos(a)).toFixed(1)}" cy="${(52 + 35 * Math.sin(a)).toFixed(1)}" r="11.5" fill="${i % 2 ? '#b5581b' : '#c96a22'}"/>`;
      }
      return `${mane}<circle cx="50" cy="52" r="34" fill="#c96a22"/>
        <circle cx="32" cy="30" r="7" fill="#f6c15a"/><circle cx="68" cy="30" r="7" fill="#f6c15a"/>
        <ellipse cx="50" cy="54" rx="26" ry="26" fill="#f6c15a"/>
        <ellipse cx="50" cy="67" rx="14" ry="10.5" fill="#fff1d0"/>
        <ellipse cx="40" cy="50" rx="3.3" ry="4.1" fill="#2b1d14"/><ellipse cx="60" cy="50" rx="3.3" ry="4.1" fill="#2b1d14"/>
        <circle cx="41" cy="48.5" r="1.1" fill="#fff"/><circle cx="61" cy="48.5" r="1.1" fill="#fff"/>
        <path d="M45 60 h10 l-5 5 z" fill="#6d3b1a"/>
        <path d="M50 65 v3 M50 68 q-4.5 4 -8 0 M50 68 q4.5 4 8 0" stroke="#6d3b1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    }
    case 'panda':
      return `<circle cx="25" cy="26" r="12" fill="#222"/><circle cx="75" cy="26" r="12" fill="#222"/>
        <ellipse cx="50" cy="54" rx="35" ry="32" fill="#fafafa"/>
        <ellipse cx="37" cy="50" rx="8" ry="10.5" fill="#222" transform="rotate(25 37 50)"/><ellipse cx="63" cy="50" rx="8" ry="10.5" fill="#222" transform="rotate(-25 63 50)"/>
        <circle cx="38.5" cy="49" r="3" fill="#fff"/><circle cx="61.5" cy="49" r="3" fill="#fff"/>
        <circle cx="39" cy="49.5" r="1.6" fill="#222"/><circle cx="61" cy="49.5" r="1.6" fill="#222"/>
        <ellipse cx="50" cy="63" rx="5.5" ry="4" fill="#222"/>
        <path d="M50 67 v3 M50 70 q-4.5 4 -8 0 M50 70 q4.5 4 8 0" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <circle cx="33" cy="64" r="4" fill="#ff8fa3" opacity=".4"/><circle cx="67" cy="64" r="4" fill="#ff8fa3" opacity=".4"/>`;
    case 'elephant':
      return `<ellipse cx="18" cy="50" rx="17" ry="24" fill="#8fa3b3"/><ellipse cx="82" cy="50" rx="17" ry="24" fill="#8fa3b3"/>
        <ellipse cx="18" cy="50" rx="10" ry="16" fill="#f3b6c3" opacity=".6"/><ellipse cx="82" cy="50" rx="10" ry="16" fill="#f3b6c3" opacity=".6"/>
        <ellipse cx="50" cy="46" rx="27" ry="27" fill="#a7b8c6"/>
        <path d="M43 58 C42 74 44 86 52 93 C56 96 61 92 57 88 C52 82 54 72 57 58 Z" fill="#a7b8c6"/>
        <path d="M45 70 h9 M45.5 77 h8" stroke="#8fa3b3" stroke-width="1.6"/>
        <path d="M37 61 C34 68 35 73 38 75" stroke="#fffdf5" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M63 61 C66 68 65 73 62 75" stroke="#fffdf5" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="40" cy="45" rx="3.2" ry="4" fill="#2b1d14"/><ellipse cx="60" cy="45" rx="3.2" ry="4" fill="#2b1d14"/>
        <circle cx="41" cy="43.5" r="1.1" fill="#fff"/><circle cx="61" cy="43.5" r="1.1" fill="#fff"/>`;
    case 'peacock': {
      let fan = '';
      for (let i = 0; i < 9; i++) {
        const a = -170 + i * 20;
        const r = (a * Math.PI) / 180;
        const x = 50 + 34 * Math.cos(r);
        const y = 66 + 34 * Math.sin(r);
        fan += `<g transform="rotate(${a + 90} ${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="15" fill="#2e7d32"/><ellipse cx="${x.toFixed(1)}" cy="${(y - 5).toFixed(1)}" rx="4.5" ry="5.5" fill="#00897b"/><circle cx="${x.toFixed(1)}" cy="${(y - 5).toFixed(1)}" r="2.6" fill="#1a237e"/></g>`;
      }
      return `${fan}
        <path d="M50 30 C62 30 66 44 62 56 C60 66 62 80 66 96 L34 96 C38 80 40 66 38 56 C34 44 38 30 50 30 Z" fill="#1565c0"/>
        <path d="M50 30 C62 30 66 44 62 56 L38 56 C34 44 38 30 50 30 Z" fill="#1e88e5"/>
        <path d="M46 30 L42 16 M50 29 V13 M54 30 L58 16" stroke="#1565c0" stroke-width="1.6"/>
        <circle cx="42" cy="15" r="2.6" fill="#00acc1"/><circle cx="50" cy="12" r="2.6" fill="#00acc1"/><circle cx="58" cy="15" r="2.6" fill="#00acc1"/>
        <path d="M44 44 C46 40 54 40 56 44" stroke="#fff" stroke-width="3" fill="none"/>
        <circle cx="45" cy="43" r="2.6" fill="#2b1d14"/><circle cx="55" cy="43" r="2.6" fill="#2b1d14"/>
        <path d="M47 49 L50 56 L53 49 Z" fill="#ffb300"/>`;
    }
    case 'cow':
      return `<path d="M26 26 C20 18 22 12 28 12 C28 18 31 22 34 24 Z M74 26 C80 18 78 12 72 12 C72 18 69 22 66 24 Z" fill="#e0d3b8"/>
        <ellipse cx="18" cy="40" rx="11" ry="6" fill="#fafafa" transform="rotate(-20 18 40)"/><ellipse cx="82" cy="40" rx="11" ry="6" fill="#fafafa" transform="rotate(20 82 40)"/>
        <ellipse cx="50" cy="48" rx="28" ry="30" fill="#fafafa"/>
        <path d="M30 30 C38 24 46 30 44 40 C40 46 30 44 28 38 Z" fill="#3a3a3a"/><path d="M66 46 C74 44 78 52 74 58 C70 60 64 56 66 46 Z" fill="#3a3a3a"/>
        <ellipse cx="50" cy="69" rx="20" ry="13" fill="#f8b4c0"/>
        <ellipse cx="43" cy="69" rx="2.8" ry="3.6" fill="#b5606f"/><ellipse cx="57" cy="69" rx="2.8" ry="3.6" fill="#b5606f"/>
        <ellipse cx="40" cy="50" rx="3.2" ry="4" fill="#2b1d14"/><ellipse cx="60" cy="50" rx="3.2" ry="4" fill="#2b1d14"/>
        <circle cx="41" cy="48.5" r="1.1" fill="#fff"/><circle cx="61" cy="48.5" r="1.1" fill="#fff"/>`;
    default:
      return '';
  }
}

function bot(id) {
  switch (id) {
    case 'robot':
      return `<path d="M50 10 V22" stroke="#78909c" stroke-width="3"/><circle cx="50" cy="9" r="4.5" fill="#ff5252"/>
        <rect x="15" y="40" width="8" height="18" rx="3" fill="#78909c"/><rect x="77" y="40" width="8" height="18" rx="3" fill="#78909c"/>
        <rect x="21" y="21" width="58" height="52" rx="14" fill="#cfd8dc" stroke="#90a4ae" stroke-width="2"/>
        <rect x="29" y="31" width="42" height="26" rx="9" fill="#263238"/>
        <ellipse cx="40" cy="44" rx="5" ry="6" fill="#4dd0e1"/><ellipse cx="60" cy="44" rx="5" ry="6" fill="#4dd0e1"/>
        <path d="M38 64 h24" stroke="#78909c" stroke-width="3" stroke-linecap="round"/>
        <path d="M24 100 C24 84 36 78 50 78 C64 78 76 84 76 100 Z" fill="#90a4ae"/><circle cx="50" cy="89" r="4" fill="#4dd0e1"/>`;
    case 'alien':
      return `<path d="M36 24 L28 8 M64 24 L72 8" stroke="#558b2f" stroke-width="2.6"/><circle cx="28" cy="7" r="4" fill="#c6ff00"/><circle cx="72" cy="7" r="4" fill="#c6ff00"/>
        <path d="M50 16 C72 16 82 32 80 48 C78 66 64 80 50 80 C36 80 22 66 20 48 C18 32 28 16 50 16 Z" fill="#8bc34a"/>
        <ellipse cx="37" cy="46" rx="10" ry="6.5" fill="#1b1b1b" transform="rotate(25 37 46)"/><ellipse cx="63" cy="46" rx="10" ry="6.5" fill="#1b1b1b" transform="rotate(-25 63 46)"/>
        <circle cx="34" cy="43.5" r="2" fill="#fff"/><circle cx="60" cy="43.5" r="2" fill="#fff"/>
        <path d="M43 64 Q50 69 57 64" stroke="#33691e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M28 100 C30 88 40 84 50 84 C60 84 70 88 72 100 Z" fill="#7e57c2"/>`;
    case 'cyborg':
      return `<rect x="22" y="18" width="56" height="58" rx="20" fill="#455a64"/>
        <path d="M50 18 H58 C70 18 78 26 78 38 V56 C78 68 70 76 58 76 H50 Z" fill="#b0bec5"/>
        <rect x="27" y="38" width="46" height="13" rx="6.5" fill="#d50000"/><rect x="27" y="38" width="46" height="13" rx="6.5" fill="url(#avShade)"/>
        <circle cx="62" cy="44.5" r="3" fill="#ffeb3b"/>
        <path d="M38 63 h24" stroke="#cfd8dc" stroke-width="3" stroke-linecap="round"/>
        <path d="M24 100 C24 86 36 80 50 80 C64 80 76 86 76 100 Z" fill="#37474f"/><path d="M40 90 h20" stroke="#d50000" stroke-width="3"/>`;
    case 'ufo':
      return `<path d="M30 46 C30 28 70 28 70 46 Z" fill="#80deea" opacity=".9"/>
        <ellipse cx="50" cy="41" rx="7" ry="8" fill="#8bc34a"/><circle cx="47.5" cy="40" r="1.6" fill="#111"/><circle cx="52.5" cy="40" r="1.6" fill="#111"/>
        <ellipse cx="50" cy="52" rx="40" ry="12" fill="#90a4ae"/><ellipse cx="50" cy="49" rx="40" ry="9" fill="#cfd8dc"/>
        <circle cx="24" cy="52" r="3" fill="#ffeb3b"/><circle cx="38" cy="56" r="3" fill="#ff5252"/><circle cx="50" cy="57.5" r="3" fill="#69f0ae"/><circle cx="62" cy="56" r="3" fill="#ff5252"/><circle cx="76" cy="52" r="3" fill="#ffeb3b"/>
        <path d="M36 64 L28 92 H72 L64 64 Z" fill="#fff59d" opacity=".55"/>`;
    default:
      return '';
  }
}

const S = SKIN;
const ART = {
  // Girls & Boys
  girl: person({ skin: S[1], hair: ['pigtails', 'fringe'], hc: '#4a2a17', outfit: '#ec407a' }),
  boy: person({ skin: S[2], hair: ['spiky'], hc: '#2b1a10', outfit: '#1e88e5' }),
  child: person({ skin: S[0], hair: ['short'], hc: '#a0522d', outfit: '#ffb300' }),
  student_girl: person({ skin: S[2], hair: ['longBack', 'fringe'], hc: '#24150c', outfit: '#5c6bc0', front: A.gradcap }),
  student_boy: person({ skin: S[3], hair: ['short'], hc: '#1a0f08', outfit: '#26a69a', front: A.gradcap }),
  // Women & Men
  woman: person({ skin: S[1], hair: ['longBack', 'fringe'], hc: '#3b2416', outfit: '#8e24aa', front: A.bindi }),
  man: person({ skin: S[2], hair: ['short', 'mustache'], hc: '#24150c', outfit: '#43a047' }),
  hijab: hijab('#00897b', S[1], '#00695c'),
  turban: person({ skin: S[3], hair: ['beard', 'mustache'], hc: '#1f140c', outfit: '#3949ab', front: turban }),
  person: person({ skin: S[2], hair: ['short'], hc: '#5d4037', outfit: '#78909c' }),
  grandma: person({ skin: S[1], hair: ['bun', 'fringe'], hc: '#cfcfcf', outfit: '#d81b60', front: A.glasses + A.bindi, brow: '#9e9e9e' }),
  grandpa: person({ skin: S[2], hair: ['sides', 'mustache'], hc: '#e0e0e0', outfit: '#8d6e63', front: A.glasses, brow: '#bdbdbd' }),
  // Health heroes
  doctor_w: person({ skin: S[2], hair: ['longBack', 'fringe'], hc: '#2b1a10', outfit: '#f4f7f8', extra: A.coat('#26a69a') + A.stetho }),
  doctor_m: person({ skin: S[3], hair: ['short'], hc: '#1a0f08', outfit: '#f4f7f8', extra: A.coat('#42a5f5') + A.stetho }),
  scientist: person({ skin: S[0], hair: ['bun', 'fringe'], hc: '#6d4c41', outfit: '#f4f7f8', extra: A.coat('#ab47bc'), front: A.goggles }),
  farmer_w: person({ skin: S[3], hair: ['longBack', 'fringe'], hc: '#1f140c', outfit: '#fb8c00', extra: A.sash, front: A.farmerHat + A.bindi }),
  farmer_m: person({ skin: S[4], hair: ['short', 'mustache'], hc: '#140c06', outfit: '#6d9b3a', front: A.farmerHat }),
  teacher: person({ skin: S[1], hair: ['longBack', 'fringe'], hc: '#4a2a17', outfit: '#c0ca33', extra: A.book, front: A.glasses }),
  heroine: person({ skin: S[2], hair: ['longBack', 'fringe'], hc: '#2b1a10', outfit: '#1565c0', back: A.cape, extra: A.star, front: A.mask }),
  hero: person({ skin: S[3], hair: ['spiky'], hc: '#140c06', outfit: '#1565c0', back: A.cape, extra: A.star, front: A.mask }),
  // Animals
  tiger: animal('tiger'),
  lion: animal('lion'),
  panda: animal('panda'),
  elephant: animal('elephant'),
  peacock: animal('peacock'),
  cow: animal('cow'),
  // Computer
  robot: bot('robot'),
  alien: bot('alien'),
  cyborg: bot('cyborg'),
  ufo: bot('ufo'),
  // Rewards (unlocked by finishing levels)
  asha: person({ skin: S[3], hair: ['bun', 'fringe'], hc: '#1f140c', outfit: '#ec407a', extra: A.sash + A.cross, front: A.bindi }),
  vet: person({ skin: S[2], hair: ['short'], hc: '#3e2723', outfit: '#f4f7f8', extra: A.coat('#8d6e63') + A.paw }),
  champion: person({ skin: S[2], hair: ['spiky'], hc: '#24150c', outfit: '#7b1fa2', back: A.cape.replace('#c62828', '#f5c542'), extra: A.medal, front: A.crown }),
  // Mascots
  drdhaal: `<path d="M50 6 L86 19 V47 C86 71 69 87 50 95 C31 87 14 71 14 47 V19 Z" fill="#12855f" stroke="#e8c867" stroke-width="4" stroke-linejoin="round"/>
    <path d="M50 14 L78 24 V47 C78 65 66 78 50 85 Z" fill="#000" opacity=".12"/>
    <rect x="43" y="20" width="14" height="5" rx="2.5" fill="#fff"/><rect x="47.5" y="15.5" width="5" height="14" rx="2.5" fill="#fff"/>
    <ellipse cx="39" cy="46" rx="5" ry="6" fill="#fff"/><ellipse cx="61" cy="46" rx="5" ry="6" fill="#fff"/>
    <circle cx="40" cy="47" r="2.8" fill="#1b1b1b"/><circle cx="62" cy="47" r="2.8" fill="#1b1b1b"/>
    <path d="M38 62 Q50 73 62 62" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="31" cy="58" r="4" fill="#ff8a80" opacity=".5"/><circle cx="69" cy="58" r="4" fill="#ff8a80" opacity=".5"/>`,
  superbug: (() => {
    let spikes = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 50 + 30 * Math.cos(a);
      const y1 = 52 + 30 * Math.sin(a);
      const x2 = 50 + 44 * Math.cos(a);
      const y2 = 52 + 44 * Math.sin(a);
      spikes += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#558b2f" stroke-width="4" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.2" fill="#9ccc65"/>`;
    }
    return `${spikes}<circle cx="50" cy="52" r="32" fill="#7cb342"/>
      <circle cx="34" cy="70" r="4.5" fill="#9575cd"/><circle cx="68" cy="34" r="3.5" fill="#9575cd"/><circle cx="70" cy="68" r="3" fill="#9575cd"/>
      <path d="M32 40 L45 46 M68 40 L55 46" stroke="#1b1b1b" stroke-width="3.6" stroke-linecap="round"/>
      <ellipse cx="40" cy="50" rx="5" ry="5.5" fill="#fff"/><ellipse cx="60" cy="50" rx="5" ry="5.5" fill="#fff"/>
      <circle cx="41.5" cy="51.5" r="2.7" fill="#c62828"/><circle cx="58.5" cy="51.5" r="2.7" fill="#c62828"/>
      <path d="M36 62 Q50 74 64 62 Z" fill="#3e2723"/><path d="M40 63 l3 5 3-4.5 4 5 4-5 3 4.5 3-5" fill="#fff"/>`;
  })()
};

export const AVATAR_IDS = Object.keys(ART);

const DEFS = '<defs><linearGradient id="avShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>';

export function avatarSvg(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DEFS}${ART[id] || ART.person}</svg>`;
}

const cache = {};
export function avatarUri(id) {
  const key = ART[id] ? id : 'person';
  if (!cache[key]) cache[key] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvg(key))}`;
  return cache[key];
}

// Old saved games stored emoji. Map them to the new artwork.
const EMOJI = {
  '👧': 'girl', '👦': 'boy', '🧒': 'child', '👩‍🎓': 'student_girl', '👨‍🎓': 'student_boy',
  '👩': 'woman', '👨': 'man', '🧕': 'hijab', '👳‍♂️': 'turban', '🧑': 'person', '👵': 'grandma', '👴': 'grandpa',
  '👩‍⚕️': 'doctor_w', '👨‍⚕️': 'doctor_m', '👩‍🔬': 'scientist', '👩‍🌾': 'farmer_w', '👨‍🌾': 'farmer_m', '👩‍🏫': 'teacher',
  '🦸‍♀️': 'heroine', '🦸‍♂️': 'hero', '🐯': 'tiger', '🦁': 'lion', '🐼': 'panda', '🐘': 'elephant', '🦚': 'peacock', '🐄': 'cow',
  '🤖': 'robot', '👾': 'alien', '🦾': 'cyborg', '🛸': 'ufo'
};
export const normalizeAvatar = (a) => (ART[a] ? a : EMOJI[a] || 'person');

// Colour-blind helper: every token colour also gets its own shape (drawn in a 10x10 box at 0,0).
export const SHAPES = {
  red: 'M0 -4.2 L4.2 3.2 L-4.2 3.2 Z',
  blue: 'M-3.3 -3.3 H3.3 V3.3 H-3.3 Z',
  yellow: 'M0 -4.4 L1.3 -1.4 L4.4 -1.2 L2 .9 L2.8 4 L0 2.3 L-2.8 4 L-2 .9 L-4.4 -1.2 L-1.3 -1.4 Z',
  green: 'M0 -4.4 L4.4 0 L0 4.4 L-4.4 0 Z',
  purple: 'M0 4 C-5 .5 -4 -4 -1.8 -4 C-.8 -4 0 -3 0 -2.4 C0 -3 .8 -4 1.8 -4 C4 -4 5 .5 0 4 Z',
  orange: 'M-1.4 -4.2 H1.4 V-1.4 H4.2 V1.4 H1.4 V4.2 H-1.4 V1.4 H-4.2 V-1.4 H-1.4 Z',
  pink: 'M0 -3.8 A3.8 3.8 0 1 1 -.01 -3.8 Z',
  teal: 'M-2.2 -3.9 H2.2 L4.4 0 L2.2 3.9 H-2.2 L-4.4 0 Z'
};
