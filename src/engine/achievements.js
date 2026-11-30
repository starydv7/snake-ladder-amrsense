// Badges derived from final stats. Titles come from i18n (ach_<id>).
// Game points are NOT a measure of knowledge; use accuracy / answered for learning outcomes.
export function computeAchievements(r) {
  const list = [];
  if (r.rank === 1) list.push({ id: 'champion', icon: '🏆' });
  if (r.ladders >= 1) list.push({ id: 'ladder', icon: '🪜' });
  if (r.finished && r.snakes >= 2) list.push({ id: 'survivor', icon: '🐍' });
  if (r.shieldsUsed >= 1) list.push({ id: 'shield', icon: '🛡️' });
  if (r.combos >= 1) list.push({ id: 'combo', icon: '🔥' });
  if (r.answered >= 1) list.push({ id: 'learner', icon: '📘' });
  if (r.answered >= 3 && r.accuracy >= 80) list.push({ id: 'master', icon: '🧠' });
  if (r.answered >= 3 && r.correct === r.answered) list.push({ id: 'perfect', icon: '⭐' });
  return list;
}
