// Avatar accessories, drawn on top of the avatar in the same 100 x 100 box.
const ART = {
  cap: `<path d="M27 31 C28 13 72 13 73 31 Z" fill="#1565c0"/><path d="M71 29 Q88 30 91 37 L68 34 Z" fill="#0d47a1"/><path d="M50 15 V30" stroke="#90caf9" stroke-width="1.5"/><circle cx="50" cy="15" r="2.6" fill="#fff"/>`,
  glasses: `<rect x="33" y="41" width="15" height="10" rx="4" fill="#212121" opacity=".88"/><rect x="52" y="41" width="15" height="10" rx="4" fill="#212121" opacity=".88"/><path d="M48 44 h4 M33 44 L28 42 M67 44 L72 42" stroke="#212121" stroke-width="2"/><path d="M36 43 l4 -1" stroke="#fff" stroke-width="1.4" opacity=".7"/>`,
  garland: Array.from({ length: 9 }, (_, i) => {
    const tt = i / 8;
    const x = 32 + 36 * tt;
    const y = 70 + 12 * Math.sin(Math.PI * tt);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${i % 2 ? '#ffca28' : '#ff7043'}" stroke="#e65100" stroke-width=".6"/>`;
  }).join(''),
  turban: `<path d="M28 42 C25 22 39 10 50 10 C61 10 75 22 72 42 C66 34 58 31 50 31 C42 31 34 34 28 42 Z" fill="#e91e63"/><path d="M33 34 C40 22 60 20 68 33 M31 27 C42 15 60 15 69 26" stroke="#ad1457" stroke-width="2" fill="none"/><circle cx="50" cy="24" r="3" fill="#ffd54f"/>`,
  mask: `<path d="M37 51 Q50 49 63 51 L62 61 Q50 66 38 61 Z" fill="#90caf9" stroke="#1e88e5" stroke-width="1"/><path d="M40 55 H60 M41 58 H59" stroke="#1e88e5" stroke-width=".8"/><path d="M37 52 L29 47 M63 52 L71 47" stroke="#e3f2fd" stroke-width="1.5"/>`,
  cape: `<path d="M16 100 L24 74 C30 70 36 70 38 72 L32 100 Z" fill="#c62828"/><path d="M84 100 L76 74 C70 70 64 70 62 72 L68 100 Z" fill="#c62828"/><path d="M38 72 Q50 78 62 72" stroke="#ffd54f" stroke-width="2.5" fill="none"/>`,
  crown: `<path d="M30 25 L33.5 8 L42 18 L50 4 L58 18 L66.5 8 L70 25 Z" fill="#f5c542" stroke="#b8860b" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="14" r="2.6" fill="#e53935"/><circle cx="38" cy="19" r="1.8" fill="#43a047"/><circle cx="62" cy="19" r="1.8" fill="#1e88e5"/>`
};

export const ACC_IDS = Object.keys(ART);

const cache = {};
export function accUri(id) {
  if (!ART[id]) return null;
  if (!cache[id]) cache[id] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${ART[id]}</svg>`)}`;
  return cache[id];
}
