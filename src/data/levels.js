// Level progression. Each level is a "world" with its own board, AMR topics and one new rule.
// A level is passed with 2 stars (60%+ AMR answers right); that unlocks the next level.
// Names, world names and taglines come from i18n (lv<n>_name, lv<n>_tag, w<n>, new_l<n>).
export const LEVELS = [
  { n: 1, icon: '🌱', world: '🏡', difficulty: 'easy', quizPoints: 20, frame: ['#13a173', '#06583f'], categories: ['hygiene', 'bacteria_virus', 'antibiotic_use'] },
  { n: 2, icon: '🧭', world: '🏥', difficulty: 'normal', quizPoints: 25, frame: ['#2f6fd6', '#123a85'], categories: ['doctor', 'vaccination', 'antibiotic_use'] },
  { n: 3, icon: '🔬', world: '🐄', difficulty: 'hard', quizPoints: 30, frame: ['#8a3fd1', '#4a1784'], categories: ['animal', 'environment', 'community'] },
  { n: 4, icon: '🏆', world: '🦠', difficulty: 'expert', quizPoints: 40, frame: ['#e0a21b', '#9a5d00'], categories: null }
];

export const MAX_LEVEL = LEVELS.length;

export const levelInfo = (n) => LEVELS[Math.min(Math.max(1, n || 1), MAX_LEVEL) - 1];

// Rules switched on from a level upwards.
export const COMBO_FROM = 2; // 3 right answers in a row = bonus points
export const CHOOSE_REWARD_FROM = 3; // player chooses the reward card
export const BOSS_LEVEL = 4; // Superbug boss on the board
export const COMBO_POINTS = 15;
export const BOSS_BACK = 10;

// Settings derived from the chosen level.
export function applyLevel(settings) {
  const L = levelInfo(settings.level);
  return { ...settings, level: L.n, difficulty: L.difficulty, quizPoints: L.quizPoints };
}

// Stars for a finished game, from the human players' AMR answers.
// 1 star: game finished. 2 stars: 60%+ right. 3 stars: 80%+ right with at least 3 answers.
export function starsFor(results) {
  const humans = results.filter((r) => !r.isBot);
  const answered = humans.reduce((a, r) => a + r.answered, 0);
  const correct = humans.reduce((a, r) => a + r.correct, 0);
  if (!answered) return 1;
  const pct = (correct / answered) * 100;
  if (pct >= 80 && answered >= 3) return 3;
  if (pct >= 60) return 2;
  return 1;
}

export const PASS_STARS = 2;
