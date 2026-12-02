// Everything that can come out of a Mystery Box. Names come from i18n.
import { PETS } from './pets.js';

export const RARITIES = ['common', 'rare', 'epic', 'legendary'];
// Chance (%) of each rarity. Shown to players on the box screen.
export const RARITY_CHANCE = { common: 60, rare: 28, epic: 10, legendary: 2 };
export const RARITY_COLOR = { common: '#e9eef2', rare: '#42a5f5', epic: '#ab47bc', legendary: '#f2b705' };
export const RARITY_ICON = { common: '⚪', rare: '🔵', epic: '🟣', legendary: '🟡' };

export const BOX_DICE = [
  { id: 'cricket', rarity: 'common' },
  { id: 'glass', rarity: 'common' },
  { id: 'wood', rarity: 'common' },
  { id: 'diya', rarity: 'rare' },
  { id: 'ice', rarity: 'rare' },
  { id: 'fire', rarity: 'epic' },
  { id: 'rainbow', rarity: 'epic' },
  { id: 'diamond', rarity: 'legendary' }
];

export const ACCESSORIES = [
  { id: 'cap', rarity: 'common' },
  { id: 'glasses', rarity: 'common' },
  { id: 'garland', rarity: 'common' },
  { id: 'turban', rarity: 'rare' },
  { id: 'mask', rarity: 'rare' },
  { id: 'cape', rarity: 'epic' },
  { id: 'crown', rarity: 'legendary' }
];

export const TRAILS = [
  { id: 'flowers', rarity: 'common' },
  { id: 'bubbles', rarity: 'common' },
  { id: 'stars', rarity: 'rare' },
  { id: 'butterflies', rarity: 'epic' }
];
export const TRAIL_EMOJI = { flowers: '🌸', bubbles: '', stars: '✨', butterflies: '🦋' };

export const DANCES = [
  { id: 'bounce', rarity: 'common' },
  { id: 'wiggle', rarity: 'rare' },
  { id: 'bhangra', rarity: 'epic' }
];

// One-time boost: start the next game with a Vaccine Shield.
export const BOOST_MAX = 5;

export const CATALOG = {
  dice: BOX_DICE,
  acc: ACCESSORIES,
  trail: TRAILS,
  dance: DANCES,
  pet: PETS.map((p) => ({ id: p.id, rarity: p.rarity }))
};

export const BOX_DICE_IDS = BOX_DICE.map((d) => d.id);
