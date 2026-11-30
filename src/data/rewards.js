// Things unlocked by finishing a level (first time only).
export const REWARDS = {
  1: [{ type: 'avatar', id: 'asha' }],
  2: [{ type: 'board', id: 'festival' }, { type: 'dice', id: 'emerald' }],
  3: [{ type: 'avatar', id: 'vet' }, { type: 'board', id: 'night' }],
  4: [{ type: 'avatar', id: 'champion' }, { type: 'dice', id: 'royal' }, { type: 'board', id: 'royal' }]
};

export const REWARD_AVATARS = ['asha', 'vet', 'champion'];
export const DICE_SKINS = ['gold', 'classic', 'emerald', 'royal'];
export const BOARD_THEMES = ['classic', 'festival', 'night', 'royal'];

// Level that unlocks a given reward, or 0 if it is free.
export function unlockLevel(type, id) {
  for (const [lvl, list] of Object.entries(REWARDS)) {
    if (list.some((r) => r.type === type && r.id === id)) return Number(lvl);
  }
  return 0;
}

export const isUnlocked = (type, id, completed) => unlockLevel(type, id) <= completed;

// Board tile palettes. `ink` is the square-number colour.
export const BOARD_PALETTES = {
  classic: { tiles: ['#fff3c4', '#cdeeff', '#ffd6e0', '#d3f5cc'], ink: '#3b4d44' },
  festival: { tiles: ['#ffe1a8', '#ffcfd6', '#fff0a0', '#ffd2b0'], ink: '#6b3a12' },
  night: { tiles: ['#2c3e66', '#35507d', '#29596a', '#3f3b70'], ink: '#e9efff' },
  royal: { tiles: ['#fff6dc', '#f4e0ad', '#fbeec9', '#ecd296'], ink: '#5a4300' }
};
