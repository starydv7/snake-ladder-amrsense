// Headless engine check: plays many full games and asserts the rules from the design.
import assert from 'node:assert/strict';
import { createGame, roll, ackEvent, answerQuiz, botChoice, buildResults, skipTurn, correctIndex, chooseReward, botReward, DEFAULT_SETTINGS } from '../src/engine/GameEngine.js';
import { applyLevel, LEVELS, starsFor, COMBO_POINTS, BOSS_BACK } from '../src/data/levels.js';
import { getQuestion } from '../src/services/QuestionService.js';
import { SNAKES, LADDERS, SNAKE_LESSONS, LADDER_LESSONS, boardFor, normalizeCard, CARD_IDS } from '../src/data/board.js';
import { QUESTIONS } from '../src/data/questions.js';

const colors = ['red', 'blue', 'yellow', 'green'];
const mk = (n) => Array.from({ length: n }, (_, i) => ({ name: `P${i + 1}`, avatar: 'x', color: colors[i], isBot: false }));

function lcg(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

function playOut(state, rng) {
  let guard = 0;
  while (state.status === 'in_progress') {
    assert.ok(++guard < 20000, 'game did not terminate');
    if (state.phase === 'AWAIT_ROLL') {
      const before = state;
      state = roll(state, rng);
      assert.notEqual(state, before);
    } else {
      if (state.pending.kind === 'quiz' && !state.pending.answered) {
        assert.equal(ackEvent(state), state, 'cannot skip an unanswered quiz');
        state = answerQuiz(state, botChoice(state, rng), rng);
        if (state.pending.answered.reward === 'choose') {
          assert.equal(ackEvent(state), state, 'must choose a reward first');
          state = chooseReward(state, botReward(state));
        }
        assert.equal(answerQuiz(state, 0), state, 'cannot answer twice (no duplicate points)');
      }
      state = ackEvent(state);
    }
    state.players.forEach((p) => assert.ok(p.position >= 0 && p.position <= 100));
  }
  return state;
}

// 1. static board sanity
for (const lv of [1, 2, 3, 4]) {
  const { snakes: S, ladders: Lb, quizCells, bossCells } = boardFor(lv);
  for (const [f, s] of Object.entries(S)) assert.ok(s.to < +f && !S[s.to] && !Lb[s.to] && SNAKE_LESSONS[s.lesson], `level ${lv} snake ${f}`);
  for (const [f, l] of Object.entries(Lb)) assert.ok(l.to > +f && !S[l.to] && !Lb[l.to] && LADDER_LESSONS[l.lesson], `level ${lv} ladder ${f}`);
  assert.ok(quizCells.length >= 20, 'quiz squares ' + lv);
  assert.ok(bossCells.every((c) => !S[c] && !Lb[c] && !quizCells.includes(c)), 'boss squares are empty ' + lv);
  assert.equal(new Set(Object.values(S).map((s) => s.lesson)).size, Object.keys(S).length, 'one lesson per snake ' + lv);
}
assert.ok(Object.keys(boardFor(4).snakes).length > Object.keys(boardFor(1).snakes).length, 'harder levels have more snakes');
assert.ok(Object.keys(boardFor(4).ladders).length < Object.keys(boardFor(1).ladders).length, 'harder levels have fewer ladders');
assert.equal(normalizeCard('s30'), 's1'); assert.equal(normalizeCard('l77'), 'l8'); assert.equal(CARD_IDS.length, 18);
assert.ok(QUESTIONS.length >= 200, 'need 200+ questions, have ' + QUESTIONS.length);
assert.equal(new Set(QUESTIONS.map((q) => q.en.q)).size, QUESTIONS.length, 'duplicate question text');
for (const q of QUESTIONS) { assert.equal(q.en.options.length, 4, q.id); assert.equal(new Set(q.en.options).size, 4, 'duplicate option ' + q.id); assert.ok(q.en.explanation, q.id); }
for (const d of [1, 2, 3]) assert.ok(QUESTIONS.filter((q) => q.difficulty === d).length >= 30, 'difficulty ' + d);
for (const lang of ['en', 'hi', 'kn']) {
  for (const [f, s] of Object.entries({ ...SNAKE_LESSONS, ...LADDER_LESSONS })) { const x = s.text[lang]; assert.ok(x && x.title && x.fact && x.label, 'lesson text ' + lang + ' ' + f); }
  assert.equal(new Set(Object.values(SNAKE_LESSONS).map((s) => s.text[lang].label)).size, Object.keys(SNAKE_LESSONS).length, 'each snake has its own message ' + lang);
  for (const q of QUESTIONS) { const x = q[lang]; assert.ok(x && x.q && x.explanation, 'question ' + lang + ' ' + q.id); assert.equal(new Set(x.options).size, 4, 'options ' + lang + ' ' + q.id); }
}

// 2. full games for 2/3/4 players, every rule combination
let games = 0;
for (const n of [2, 3, 4]) {
  for (const winningRule of ['exact_100', 'bounce']) {
    for (const duration of ['quick', 'standard', 'extended']) {
      for (const extraRollOnSix of [false, true]) {
        for (let seed = 1; seed <= 15; seed++) {
          const rng = lcg(seed * 7919 + n);
          let g = createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, winningRule, duration, extraRollOnSix, questionFrequency: 'learning', difficulty: 'hard' }, players: mk(n) });
          g = playOut(g, rng);
          assert.equal(g.status, 'completed');
          assert.equal(new Set(g.finalRanking).size, n, 'everyone ranked once');
          const res = buildResults(g);
          assert.deepEqual(res.map((r) => r.rank), res.map((_, i) => i + 1));
          assert.ok(g.asked <= 20);
          games++;
        }
      }
    }
  }
}

// 3. single player + computer
{
  const g = playOut(createGame({ mode: 'single', settings: DEFAULT_SETTINGS, players: [{ name: 'A', avatar: 'x', color: 'red' }, { name: 'Computer', avatar: 'b', color: 'blue', isBot: true }] }), lcg(5));
  assert.equal(g.status, 'completed');
}

// 4. specific rules
const base = (rule = 'exact_100') => createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, winningRule: rule }, players: mk(2) });
{ // exact: overshoot stays put and turn passes
  let g = base(); g.players[0].position = 97;
  g = roll(g, Math.random, 6);
  assert.equal(g.players[0].position, 97); assert.equal(g.turn, 1); assert.equal(g.lastMove.blocked, true);
}
{ // bounce: 98 + 6 = 104 -> bounces back to 96
  let g = base('bounce'); g.players[0].position = 98;
  g = roll(g, Math.random, 6);
  assert.equal(g.players[0].position, 96);
}
{ // exact 100 wins, gets a finish event, and is not moved again
  let g = base(); g.players[0].position = 96;
  g = roll(g, Math.random, 4);
  assert.equal(g.players[0].position, 100); assert.equal(g.pending.kind, 'finish');
  assert.equal(roll(g, Math.random, 3), g, 'no rolling while an event is pending (no double roll)');
  g = ackEvent(g);
  assert.equal(g.status, 'completed'); assert.equal(g.finalRanking[0], 'p1');
}
{ // snake: exactly one jump, no chaining; ladder awards points once
  let g = base(); g.players[0].position = 24;
  g = roll(g, Math.random, 6); // 30 -> 10
  assert.equal(g.players[0].position, 10); assert.equal(g.pending.kind, 'snake');
  g = ackEvent(g); assert.equal(g.turn, 1);
  g.players[1].position = 3;
  g = roll(g, Math.random, 1); // 4 -> ladder 26
  assert.equal(g.players[1].position, 26); assert.equal(g.players[1].points, 10);
}
{ // two tokens on the same square is allowed
  let g = base(); g.players[0].position = 14; g.players[1].position = 16;
  g = roll(g, Math.random, 2);
  assert.equal(g.players[0].position, 16); assert.equal(g.players[1].position, 16);
}
{ // resume: a saved state restores exactly (JSON round trip mid-event)
  let g = base(); g.players[0].position = 24;
  g = roll(g, Math.random, 6);
  const restored = JSON.parse(JSON.stringify(g));
  assert.deepEqual(restored, g);
  assert.equal(ackEvent(restored).turn, 1);
}
{ // extra roll on six when enabled
  let g = createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, extraRollOnSix: true }, players: mk(2) });
  g.players[0].position = 24;
  g = roll(g, Math.random, 6); // 30 -> snake; ack gives bonus roll
  g = ackEvent(g);
  assert.equal(g.turn, 0);
}
{ // questions never run out
  let g = createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, questionFrequency: 'learning', difficulty: 'easy' }, players: mk(2) });
  g.usedQ = QUESTIONS.filter((q) => q.difficulty === 1).map((q) => q.id);
  g.players[0].position = 2;
  g = roll(g, Math.random, 3); // lands on 5 (quiz)
  assert.equal(g.pending.kind, 'quiz');
}

{ // missed turn: token stays, next player goes, cannot skip during an event
  let g = createGame({ mode: 'local', settings: DEFAULT_SETTINGS, players: mk(3) });
  g.players[0].position = 40;
  g = skipTurn(g);
  assert.equal(g.turn, 1); assert.equal(g.players[0].position, 40); assert.equal(g.players[0].missed, 1);
  g = skipTurn(g); assert.equal(g.turn, 2);
  g = skipTurn(g); assert.equal(g.turn, 0, 'rotation wraps');
  g.players[0].position = 24; g = roll(g, Math.random, 6);
  assert.equal(skipTurn(g), g, 'no skip while an event is pending');
}
{ // levels: harder questions and more points per correct answer
  for (const L of LEVELS) {
    let g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: L.n, questionFrequency: 'learning' }), players: mk(2) });
    const qc = boardFor(L.n).quizCells.find((c) => c > 1 && (!g.boss || c !== g.boss.pos));
    g.players[0].position = qc - 1; g = roll(g, Math.random, 1);
    assert.equal(g.pending.kind, 'quiz');
    const q = getQuestion(g.pending.questionId);
    if (L.difficulty === 'expert') assert.equal(q.difficulty, 3);
    if (L.difficulty === 'easy') assert.equal(q.difficulty, 1);
    if (L.categories) assert.ok(L.categories.includes(q.category), 'level topic ' + L.n + ' ' + q.category);
    g = answerQuiz(g, correctIndex(g.pending, q));
    assert.equal(g.players[0].points, L.quizPoints);
  }
}

{ // Vaccine Shield blocks one snake, then is used up
  let g = base(); g.players[0].position = 24; g.players[0].shield = true;
  g = roll(g, Math.random, 6); // lands on snake 30
  assert.equal(g.players[0].position, 30); assert.equal(g.pending.kind, 'shielded');
  assert.equal(g.players[0].shield, false); assert.equal(g.players[0].shieldsUsed, 1); assert.equal(g.players[0].snakes, 0);
  g = ackEvent(g); assert.equal(g.turn, 1);
}
{ // right answer -> reward card. 'extra' keeps the turn; 'shield' is stored; wrong answer costs nothing
  const quizAt = () => { let g = createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, questionFrequency: 'learning' }, players: mk(2) }); g.players[0].position = 2; return roll(g, Math.random, 3); };
  let g = quizAt(); assert.equal(g.pending.kind, 'quiz');
  let q = getQuestion(g.pending.questionId);
  g = answerQuiz(g, correctIndex(g.pending, q), () => 0.1);
  assert.equal(g.pending.answered.reward, 'extra');
  g = ackEvent(g); assert.equal(g.turn, 0, 'extra roll keeps the turn');
  g = roll(g, Math.random, 1); assert.equal(g.turn, 1, 'extra roll is used once');

  g = quizAt(); q = getQuestion(g.pending.questionId);
  g = answerQuiz(g, correctIndex(g.pending, q), () => 0.9);
  assert.equal(g.pending.answered.reward, 'shield'); assert.equal(g.players[0].shield, true);
  g = ackEvent(g); assert.equal(g.turn, 1);

  g = quizAt(); q = getQuestion(g.pending.questionId);
  const wrong = [0, 1, 2, 3].find((i) => i !== correctIndex(g.pending, q));
  g = answerQuiz(g, wrong);
  assert.equal(g.pending.answered.reward, null); assert.equal(g.players[0].points, 0); assert.equal(g.players[0].position, 5, 'no penalty');
}
{ // easy computer: when far ahead of every human it keeps the lower of two rolls
  const mkBot = (botPos, humPos) => { const g = createGame({ mode: 'single', settings: { ...DEFAULT_SETTINGS, botLevel: 'easy' }, players: [{ name: 'A', avatar: 'girl', color: 'red' }, { name: 'C', avatar: 'robot', color: 'blue', isBot: true }] }); g.players[0].position = humPos; g.players[1].position = botPos; g.turn = 1; return g; };
  const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };
  assert.equal(roll(mkBot(52, 10), seq(0.99, 0.0)).lastMove.dice, 1, 'far ahead -> lower roll');
  assert.equal(roll(mkBot(15, 10), seq(0.99, 0.0)).lastMove.dice, 6, 'not far ahead -> normal roll');
}
{ // translations: every UI key exists in Hindi and Kannada; every t('key') used in the code exists
  const { DICTS } = await import('../src/i18n/index.js');
  const { AVATAR_IDS } = await import('../src/art/avatars.js');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const en = Object.keys(DICTS.en);
  for (const l of ['hi', 'kn']) { const miss = en.filter((k) => !(k in DICTS[l])); assert.deepEqual(miss, [], 'missing ' + l + ' keys'); }
  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(jsx?|mjs)$/.test(e.name) && files.push(path.join(d, e.name))));
  walk('src');
  const used = new Set();
  for (const f of files.filter((x) => !x.includes('i18n'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bt\('([a-z0-9_]+)'/g)) used.add(m[1]);
  const unknown = [...used].filter((k) => !(k in DICTS.en));
  assert.deepEqual(unknown, [], 'keys used but not defined');
  const dyn = [...AVATAR_IDS.filter((a) => a !== 'drdhaal' && a !== 'superbug').map((a) => 'av_' + a), ...['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink', 'teal'].map((c) => 'col_' + c),
    ...[1, 2, 3, 4].flatMap((n) => ['lv' + n + '_name', 'lv' + n + '_tag']), ...['classic', 'gold', 'emerald', 'royal'].map((d) => 'dice_' + d), ...['classic', 'festival', 'night', 'royal'].map((b) => 'board_' + b),
    ...['champion', 'ladder', 'survivor', 'shield', 'learner', 'master', 'perfect'].map((a) => 'ach_' + a)];
  assert.deepEqual(dyn.filter((k) => !(k in DICTS.en)), [], 'dynamic keys');
}

// full games on every level (own board, topics, combo, reward choice, boss)
for (const level of [1, 2, 3, 4]) {
  for (const n of [2, 3, 4]) {
    for (let seed = 1; seed <= 12; seed++) {
      const rng = lcg(seed * 131 + level * 17 + n);
      let g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level, questionFrequency: 'learning', duration: 'extended' }), players: mk(n) });
      g = playOut(g, rng);
      assert.equal(g.status, 'completed');
      if (level === 4) assert.ok(g.boss && g.boss.moves > 0, 'boss moved during the game');
      games++;
    }
  }
}
{ // boss: landing on it pushes back 10 and the boss jumps; a shield blocks it; it moves when the round wraps
  let g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 4 }), players: mk(2) });
  const bp = g.boss.pos;
  g.players[0].position = bp - 3;
  g = roll(g, Math.random, 3);
  assert.equal(g.pending.kind, 'boss'); assert.equal(g.players[0].position, Math.max(1, bp - BOSS_BACK)); assert.equal(g.players[0].bossHits, 1);
  assert.notEqual(g.boss.pos, bp, 'boss jumps after a bite');
  assert.ok(boardFor(4).bossCells.includes(g.boss.pos));

  g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 4 }), players: mk(2) });
  const bp2 = g.boss.pos; g.players[0].position = bp2 - 2; g.players[0].shield = true;
  g = roll(g, Math.random, 2);
  assert.equal(g.pending.kind, 'bossBlocked'); assert.equal(g.players[0].position, bp2); assert.equal(g.players[0].shield, false);

  g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 4 }), players: mk(2) });
  const m0 = g.boss.moves; g = skipTurn(g); assert.equal(g.boss.moves, m0, 'no move mid-round'); g = skipTurn(g); assert.equal(g.boss.moves, m0 + 1, 'moves when the round wraps');
  assert.equal(createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 3 }), players: mk(2) }).boss, null, 'no boss before level 4');
}
{ // combo (level 2+): 3 right answers in a row add bonus points; level 1 has no combo
  const answerRight = (g) => { const q = getQuestion(g.pending.questionId); return answerQuiz(g, correctIndex(g.pending, q), () => 0.1); };
  for (const level of [1, 2]) {
    let g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level, questionFrequency: 'learning' }), players: mk(2) });
    const cells = boardFor(level).quizCells.slice(0, 3);
    let combo = false;
    for (const c of cells) {
      g.turn = 0; g.phase = 'AWAIT_ROLL'; g.pending = null; g.players[0].position = c - 1;
      g = roll(g, Math.random, 1);
      assert.equal(g.pending.kind, 'quiz', 'quiz at ' + c);
      g = answerRight(g);
      if (g.pending.answered.combo) combo = true;
    }
    assert.equal(combo, level === 2, 'combo only from level 2');
    if (level === 2) assert.equal(g.players[0].points, 3 * LEVELS[1].quizPoints + COMBO_POINTS);
  }
}
{ // level 3+: the player chooses the reward; only one shield at a time
  let g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 3, questionFrequency: 'learning' }), players: mk(2) });
  const c = boardFor(3).quizCells[0]; g.players[0].position = c - 1; g = roll(g, Math.random, 1);
  const q = getQuestion(g.pending.questionId); g = answerQuiz(g, correctIndex(g.pending, q));
  assert.equal(g.pending.answered.reward, 'choose'); assert.equal(ackEvent(g), g);
  g.players[0].shield = true; assert.equal(chooseReward(g, 'shield'), g, 'cannot take a second shield');
  g.players[0].shield = false; g = chooseReward(g, 'shield'); assert.equal(g.players[0].shield, true); assert.equal(g.pending.answered.reward, 'shield');
  g = ackEvent(g); assert.equal(g.turn, 1);
}
{ // stars from the humans' AMR answers; 2 stars pass the level
  const r = (answered, correct, isBot = false) => ({ answered, correct, isBot });
  assert.equal(starsFor([r(0, 0)]), 1);
  assert.equal(starsFor([r(5, 2)]), 1);
  assert.equal(starsFor([r(5, 3)]), 2);
  assert.equal(starsFor([r(5, 4)]), 3);
  assert.equal(starsFor([r(2, 2)]), 2, '3 stars needs at least 3 answers');
  assert.equal(starsFor([r(4, 1), r(10, 10, true)]), 1, 'computer answers do not count');
}

console.log(`OK: ${games} full games + rule checks passed`);
