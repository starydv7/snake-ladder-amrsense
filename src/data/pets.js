// Immunity Buddies: 45 pets in 5 groups. Names come from i18n (pet_<id>).
// power(s): what the pet can do once per game. sound: what it says when tapped.
// art: parameters for the drawing in src/art/pets.js.

export const PET_GROUPS = ['home', 'jungle', 'water', 'sky', 'magic'];

// Growth: number of right answers (while this buddy is active) needed for each stage.
export const PET_STAGES = [0, 15, 50, 120];
export const STAGE_KEYS = ['stage_0', 'stage_1', 'stage_2', 'stage_3'];

// Free first buddy: the player picks one of these.
export const STARTER_PETS = ['cat', 'dog', 'cow', 'parrot', 'rabbit', 'hen'];

// Words shown in the speech bubble (same in every language).
export const SOUND_WORD = {
  meow: 'Meow meow!', woof: 'Bhow bhow!', moo: 'Mooo!', baa: 'Mehh!', cluck: 'Kuk-kuk!', squawk: 'Mithu mithu!',
  boing: 'Boing!', heehaw: 'Dhenchu!', roar: 'Grrrr!', trumpet: 'Praaa!', chatter: 'Kich-kich!', bleat: 'Meh-meh!',
  growl: 'Hmmmph!', neigh: 'Hinhin!', hum: 'Mmmm!', squeak: 'Eek eek!', blub: 'Blub blub!', ribbit: 'Tarr-tarr!',
  quack: 'Quack!', click: 'Click-click!', honk: 'Honk!', hoot: 'Hoo-hoo!', chirp: 'Chee-chee!', screech: 'Kreee!',
  coo: 'Gutar-goo!', kuhu: 'Kuhu kuhu!', magic: 'Ting! ✨', beep: 'Beep-boop!'
};

export const POWERS = ['lucky', 'plusOne', 'halfSnake', 'roar', 'hint', 'fifty', 'retry'];
export const ROLL_POWERS = ['lucky', 'plusOne', 'halfSnake', 'roar'];
export const QUIZ_POWERS = ['hint', 'fifty', 'retry'];
export const POWER_ICON = { lucky: '🍀', plusOne: '🐾', halfSnake: '🐢', roar: '🦁', hint: '💡', fifty: '✂️', retry: '🔁' };

const P = (id, group, rarity, powers, sound, art) => ({ id, group, rarity, powers, sound, art });

export const PETS = [
  // 🏡 Home friends
  P('cat', 'home', 'common', ['lucky'], 'meow', { c: '#f4a64a', b: '#fff1dc', ears: 'cat', mouth: 'cat', x: ['whiskers', 'stripesLight'] }),
  P('dog', 'home', 'common', ['plusOne'], 'woof', { c: '#c98a52', b: '#fbe8d0', ears: 'floppy', mouth: 'dog', x: ['spotEye'] }),
  P('cow', 'home', 'common', ['halfSnake'], 'moo', { c: '#fafafa', b: '#f8c8d0', ears: 'side', mouth: 'snout', x: ['hornsSmall', 'spots'] }),
  P('goat', 'home', 'common', ['plusOne'], 'baa', { c: '#e9ddc8', b: '#ffffff', ears: 'side', mouth: 'snout', x: ['hornsCurl', 'beard'] }),
  P('hen', 'home', 'common', ['hint'], 'cluck', { c: '#fff7ec', b: '#ffe0b0', ears: 'none', mouth: 'beak', x: ['comb', 'wings'] }),
  P('parrot', 'home', 'common', ['hint'], 'squawk', { c: '#43b649', b: '#c8f2a0', ears: 'none', mouth: 'beakRed', x: ['wings', 'crestSmall'] }),
  P('rabbit', 'home', 'common', ['lucky'], 'boing', { c: '#f2f2f2', b: '#ffd6e0', ears: 'long', mouth: 'cat', x: ['whiskers', 'teeth'] }),
  P('buffalo', 'home', 'rare', ['halfSnake'], 'moo', { c: '#55524f', b: '#8a8580', ears: 'side', mouth: 'snout', x: ['hornsBig'] }),
  P('donkey', 'home', 'common', ['plusOne'], 'heehaw', { c: '#9e9e9e', b: '#e0e0e0', ears: 'long', mouth: 'snout', x: ['mane'] }),
  // 🌳 Jungle kings
  P('lion', 'jungle', 'epic', ['roar'], 'roar', { c: '#f6b946', b: '#fff1c9', ears: 'round', mouth: 'cat', x: ['maneBig', 'whiskers'] }),
  P('tiger', 'jungle', 'epic', ['roar'], 'roar', { c: '#f39a2b', b: '#fff4e6', ears: 'round', mouth: 'cat', x: ['stripes', 'whiskers'] }),
  P('elephant', 'jungle', 'rare', ['retry'], 'trumpet', { c: '#a7b8c6', b: '#d5e0e8', ears: 'big', mouth: 'trunk', x: ['tusks'] }),
  P('monkey', 'jungle', 'common', ['lucky'], 'chatter', { c: '#9c6b3f', b: '#f2d3b0', ears: 'monkey', mouth: 'smile', x: ['faceMask'] }),
  P('deer', 'jungle', 'rare', ['plusOne'], 'bleat', { c: '#c88a4a', b: '#fbe3c4', ears: 'side', mouth: 'snout', x: ['antlers', 'spotsLight'] }),
  P('bear', 'jungle', 'rare', ['halfSnake'], 'growl', { c: '#7b5133', b: '#c79b74', ears: 'round', mouth: 'snoutSmall', x: [] }),
  P('zebra', 'jungle', 'rare', ['lucky'], 'neigh', { c: '#fafafa', b: '#eeeeee', ears: 'side', mouth: 'snoutDark', x: ['stripes', 'mane'] }),
  P('giraffe', 'jungle', 'rare', ['hint'], 'hum', { c: '#f4c04e', b: '#fff3cf', ears: 'side', mouth: 'snout', x: ['spotsBrown', 'ossicones'] }),
  P('panda', 'jungle', 'epic', ['retry'], 'squeak', { c: '#fafafa', b: '#ffffff', ears: 'roundBlack', mouth: 'smile', x: ['eyePatches'] }),
  // 🌊 Water friends
  P('fish', 'water', 'common', ['plusOne'], 'blub', { c: '#ff8a3d', b: '#ffd0a6', ears: 'none', mouth: 'smile', x: ['fins', 'scales'] }),
  P('turtle', 'water', 'rare', ['halfSnake'], 'blub', { c: '#8bc34a', b: '#dcedc8', ears: 'none', mouth: 'smile', x: ['shell'] }),
  P('frog', 'water', 'common', ['lucky'], 'ribbit', { c: '#66bb6a', b: '#c5e1a5', ears: 'frog', mouth: 'smileWide', x: [] }),
  P('duck', 'water', 'common', ['plusOne'], 'quack', { c: '#ffd54f', b: '#fff3c4', ears: 'none', mouth: 'duckbill', x: ['wings'] }),
  P('dolphin', 'water', 'epic', ['lucky'], 'click', { c: '#5aa9e6', b: '#d6ecfb', ears: 'none', mouth: 'snoutLong', x: ['fins', 'dorsal'] }),
  P('crab', 'water', 'rare', ['halfSnake'], 'click', { c: '#ef5350', b: '#ffcdd2', ears: 'none', mouth: 'smile', x: ['claws', 'eyeStalks'] }),
  P('octopus', 'water', 'epic', ['fifty'], 'blub', { c: '#ab47bc', b: '#e1bee7', ears: 'none', mouth: 'smile', x: ['tentacles'] }),
  P('seal', 'water', 'rare', ['plusOne'], 'honk', { c: '#90a4ae', b: '#cfd8dc', ears: 'none', mouth: 'dog', x: ['whiskers', 'flippers'] }),
  P('swan', 'water', 'epic', ['hint'], 'honk', { c: '#ffffff', b: '#f3f3f3', ears: 'none', mouth: 'beakOrange', x: ['wings', 'crown0'] }),
  // 🪶 Sky birds
  P('peacock', 'sky', 'epic', ['lucky'], 'squawk', { c: '#1e88e5', b: '#64b5f6', ears: 'none', mouth: 'beak', x: ['tailFan', 'crest'] }),
  P('owl', 'sky', 'rare', ['fifty'], 'hoot', { c: '#8d6e63', b: '#d7ccc8', ears: 'owl', mouth: 'beak', x: ['bigEyes', 'wings'] }),
  P('maina', 'sky', 'common', ['hint'], 'chirp', { c: '#4e342e', b: '#ffcc80', ears: 'none', mouth: 'beakYellow', x: ['eyeRing', 'wings'] }),
  P('eagle', 'sky', 'epic', ['halfSnake'], 'screech', { c: '#6d4c41', b: '#efebe9', ears: 'none', mouth: 'beakHook', x: ['whiteHead', 'wings'] }),
  P('pigeon', 'sky', 'common', ['plusOne'], 'coo', { c: '#90a4ae', b: '#b0bec5', ears: 'none', mouth: 'beak', x: ['neckSheen', 'wings'] }),
  P('penguin', 'sky', 'rare', ['lucky'], 'honk', { c: '#263238', b: '#fafafa', ears: 'none', mouth: 'beakOrange', x: ['whiteFace', 'flippers'] }),
  P('sparrow', 'sky', 'common', ['hint'], 'chirp', { c: '#a1887f', b: '#efebe9', ears: 'none', mouth: 'beak', x: ['wings', 'bib'] }),
  P('flamingo', 'sky', 'rare', ['retry'], 'honk', { c: '#f48fb1', b: '#fce4ec', ears: 'none', mouth: 'beakHook', x: ['wings'] }),
  P('koel', 'sky', 'rare', ['fifty'], 'kuhu', { c: '#2b2b2b', b: '#4a4a4a', ears: 'none', mouth: 'beakGreen', x: ['redEyes', 'wings'] }),
  // ✨ Magic health heroes (two powers each)
  P('bubble', 'magic', 'epic', ['lucky', 'hint'], 'magic', { c: '#b3e5fc', b: '#e1f5fe', ears: 'none', mouth: 'smile', x: ['bubbleShine', 'glow'] }),
  P('dragon', 'magic', 'legendary', ['roar', 'retry'], 'roar', { c: '#43a047', b: '#c8e6c9', ears: 'none', mouth: 'smile', x: ['wingsDragon', 'hornsSmall', 'syringe', 'glow'] }),
  P('robot', 'magic', 'epic', ['fifty', 'plusOne'], 'beep', { c: '#b0bec5', b: '#eceff1', ears: 'antenna', mouth: 'robot', x: ['robotPanel'] }),
  P('drop', 'magic', 'epic', ['hint', 'halfSnake'], 'blub', { c: '#4fc3f7', b: '#e1f5fe', ears: 'none', mouth: 'smile', shape: 'drop', x: ['glow'] }),
  P('neem', 'magic', 'epic', ['lucky', 'fifty'], 'magic', { c: '#8bc34a', b: '#f1f8e9', ears: 'leaf', mouth: 'smile', x: ['leafWings', 'glow'] }),
  P('phoenix', 'magic', 'legendary', ['retry', 'plusOne'], 'screech', { c: '#ff7043', b: '#ffe0b2', ears: 'none', mouth: 'beak', x: ['wingsFlame', 'flameCrest', 'glow'] }),
  P('ninja', 'magic', 'epic', ['lucky', 'halfSnake'], 'magic', { c: '#37474f', b: '#90a4ae', ears: 'cat', mouth: 'smile', x: ['ninjaBand'] }),
  P('unicorn', 'magic', 'legendary', ['halfSnake', 'fifty'], 'neigh', { c: '#f3e5f5', b: '#ffffff', ears: 'side', mouth: 'snout', x: ['rainbowMane', 'horn', 'glow'] }),
  P('guard', 'magic', 'legendary', ['roar', 'fifty'], 'magic', { c: '#ffd54f', b: '#fff8e1', ears: 'round', mouth: 'smile', x: ['shieldBadge', 'goldGlow'] })
];

export const PET_BY_ID = Object.fromEntries(PETS.map((p) => [p.id, p]));
export const PET_IDS = PETS.map((p) => p.id);

export function petStage(xp = 0) {
  let s = 0;
  PET_STAGES.forEach((need, i) => { if (xp >= need) s = i; });
  return s;
}

// Right answers still needed to reach the next stage (null when fully grown).
export function toNextStage(xp = 0) {
  const s = petStage(xp);
  return s >= PET_STAGES.length - 1 ? null : PET_STAGES[s + 1] - xp;
}
