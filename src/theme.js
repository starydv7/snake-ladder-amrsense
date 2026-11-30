export const COLORS = {
  red: { hex: '#e53935' },
  blue: { hex: '#1e88e5' },
  yellow: { hex: '#fbc02d' },
  green: { hex: '#43a047' },
  purple: { hex: '#8e24aa' },
  orange: { hex: '#fb8c00' },
  pink: { hex: '#ec407a' },
  teal: { hex: '#00897b' }
};
export const COLOR_KEYS = Object.keys(COLORS);

// Avatar ids refer to the SVG artwork in src/art/avatars.js. Names come from i18n (av_<id>).
export const AVATAR_GROUPS = [
  { id: 'kids', items: ['girl', 'boy', 'child', 'student_girl', 'student_boy'] },
  { id: 'adults', items: ['woman', 'man', 'hijab', 'turban', 'person', 'grandma', 'grandpa'] },
  { id: 'heroes', items: ['doctor_w', 'doctor_m', 'scientist', 'farmer_w', 'farmer_m', 'teacher', 'heroine', 'hero'] },
  { id: 'animals', items: ['tiger', 'lion', 'panda', 'elephant', 'peacock', 'cow'] }
];

export const BOT_AVATARS = ['robot', 'alien', 'cyborg', 'ufo'];

// Empty player slot: the user must choose avatar and colour themselves.
export const emptyPlayer = () => ({ name: '', avatar: null, color: null });
export const emptyPlayers = () => [0, 1, 2, 3].map(emptyPlayer);
