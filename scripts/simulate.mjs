// Headless engine check: plays many full games and asserts the rules from the design.
import assert from 'node:assert/strict';
import { createGame, roll, ackEvent, answerQuiz, botChoice, buildResults, skipTurn, correctIndex, chooseReward, botReward, canUsePower, usePower, DEFAULT_SETTINGS } from '../src/engine/GameEngine.js';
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

// ---------- Coins, Mystery Box, Immunity Buddies ----------
{
  const E = await import('../src/engine/economy.js');
  const { PETS, PET_IDS, petStage } = await import('../src/data/pets.js');
  const { CATALOG } = await import('../src/data/collectibles.js');
  const { petSvg } = await import('../src/art/pets.js');
  const { DICTS } = await import('../src/i18n/index.js');
  assert.equal(PETS.length, 45, '45 buddies');
  assert.equal(new Set(PET_IDS).size, 45);
  for (const id of PET_IDS) {
    for (const st of [0, 1, 2, 3]) { const s = petSvg(id, st, st === 1); assert.ok(s.startsWith('<svg') && !s.includes('undefined') && !s.includes('NaN'), 'pet art ' + id + st); }
    for (const l of ['en', 'hi', 'kn']) assert.ok(DICTS[l]['pet_' + id], `pet name ${l} ${id}`);
  }
  for (const [slot, list] of Object.entries(CATALOG)) for (const it of list) {
    const key = { dice: 'dice_', acc: 'acc_', trail: 'trail_', dance: 'dance_', pet: 'pet_' }[slot] + it.id;
    for (const l of ['en', 'hi', 'kn']) assert.ok(DICTS[l][key], `item name ${l} ${key}`);
  }
  for (const pw of ['lucky', 'plusOne', 'halfSnake', 'roar', 'hint', 'fifty', 'retry']) for (const l of ['en', 'hi', 'kn']) assert.ok(DICTS[l]['pw_' + pw] && DICTS[l]['pw_' + pw + '_x'], 'power text ' + l + pw);

  // Broken saved data is repaired, never crashes
  for (const bad of [null, 42, 'x', { coins: -50, boxes: 'a', pets: { nope: 1, cat: { xp: -3 } }, owned: { dice: ['diamond', 'fake'] }, equipped: { acc: 'crown' }, activePet: 'nope', eggs: [{ pet: 'cat' }, { pet: 'dog', progress: 9 }, 5] }]) {
    const s = E.sanitizeInventory(bad);
    assert.ok(s.coins >= 0 && Number.isInteger(s.boxes));
    if (bad && typeof bad === 'object') {
      assert.deepEqual(s.owned.dice, ['diamond']); assert.equal(s.equipped.acc, null, 'cannot wear what you do not own');
      assert.equal(s.activePet, 'cat'); assert.equal(s.pets.cat.xp, 0);
      assert.deepEqual(s.eggs.map((e) => e.pet), ['dog'], 'egg of an owned pet removed'); assert.equal(s.eggs[0].progress, E.EGG_HATCH - 1);
    }
  }

  // Starter, game rewards (once per game id), daily limit for repeat boxes, camp/bot give nothing
  let inv = E.emptyInventory();
  assert.equal(E.chooseStarter(inv, 'lion', '2026-12-01'), inv, 'lion is not a starter');
  inv = E.chooseStarter(inv, 'cat', '2026-12-01');
  assert.equal(inv.activePet, 'cat'); assert.equal(E.chooseStarter(inv, 'dog', '2026-12-01'), inv, 'only one free starter');
  const me = { correct: 4, ladders: 2, rank: 1, isBot: false };
  let r = E.rewardGame(inv, { gameId: 'g1', mode: 'local', level: 1, stars: 3, passed: true, me, today: '2026-12-01' });
  assert.equal(r.summary.coins, 4 * 5 + 2 * 2 + 20 + 30); assert.equal(r.summary.boxes, 2, 'first pass + first 3 stars');
  assert.equal(r.inv.pets.cat.xp, 4 + E.FEED.winXp, 'right answers + win bonus');
  assert.equal(r.summary.fed, true); assert.equal(r.inv.fedOn, '2026-12-01');
  { // feeding from a game: right answer, win, or 100+ points; 100+ points gives bonus growth
    const base = { ...E.emptyInventory(), pets: { dog: { xp: 0 } }, activePet: 'dog', fedOn: '2026-11-01' };
    const g = (m, id) => E.rewardGame(base, { gameId: id, mode: 'local', level: 1, stars: 1, passed: false, me: m, today: '2026-12-05' });
    const big = g({ correct: 0, ladders: 0, rank: 2, points: 120 }, 'f1');
    assert.equal(big.inv.fedOn, '2026-12-05'); assert.equal(big.inv.pets.dog.xp, E.FEED.pointsXp, '100+ points = bonus food');
    const win = g({ correct: 0, ladders: 0, rank: 1, points: 60 }, 'f2');
    assert.equal(win.inv.fedOn, '2026-12-05'); assert.equal(win.inv.pets.dog.xp, E.FEED.winXp);
    const both = g({ correct: 1, ladders: 0, rank: 1, points: 150 }, 'f3');
    assert.equal(both.inv.pets.dog.xp, 1 + E.FEED.winXp + E.FEED.pointsXp);
    const none = g({ correct: 0, ladders: 1, rank: 2, points: 40 }, 'f4');
    assert.equal(none.inv.fedOn, '2026-11-01', 'no right answer, no win, under 100: not fed'); assert.equal(none.summary.fed, undefined);
    assert.equal(E.isAsleep(base, '2026-12-05'), true); assert.equal(E.isAsleep(big.inv, '2026-12-05'), false, 'a game wakes the buddy');
  }
  const again = E.rewardGame(r.inv, { gameId: 'g1', mode: 'local', level: 1, stars: 3, passed: true, me, today: '2026-12-01' });
  assert.equal(again.inv, r.inv); assert.equal(again.summary.already, true, 'same game never rewarded twice');
  inv = r.inv;
  for (let i = 2; i <= 6; i++) inv = E.rewardGame(inv, { gameId: 'g' + i, mode: 'local', level: 1, stars: 2, passed: true, me: { ...me, rank: 2 }, today: '2026-12-01' }).inv;
  assert.equal(inv.boxes, 2 + E.DAILY_GAME_BOXES, 'repeat passes capped per day');
  inv = E.rewardGame(inv, { gameId: 'g7', mode: 'local', level: 1, stars: 2, passed: true, me, today: '2026-12-02' }).inv;
  assert.equal(inv.boxes, 3 + E.DAILY_GAME_BOXES, 'new day, new repeat box');
  assert.equal(E.rewardGame(inv, { gameId: 'c1', mode: 'camp', level: 1, stars: 3, passed: true, me, today: '2026-12-02' }).inv, inv, 'camp gives nothing');
  assert.equal(E.rewardGame(inv, { gameId: 'b1', mode: 'single', level: 1, stars: 3, passed: true, me: { ...me, isBot: true }, today: '2026-12-02' }).inv, inv, 'bot gives nothing');

  // Daily: once per date, feeds the buddy, 7-day streak box, sleeping rule
  let d = E.rewardDaily(inv, { date: '2026-12-03', correct: false, streak: 7 });
  assert.equal(d.summary.coins, 10 + 50); assert.equal(d.summary.boxes, 1); assert.equal(d.inv.fedOn, '2026-12-03');
  assert.equal(E.rewardDaily(d.inv, { date: '2026-12-03', correct: true, streak: 7 }).summary.already, true);
  assert.equal(E.isAsleep(d.inv, '2026-12-04'), false, 'awake the day after');
  assert.equal(E.isAsleep(d.inv, '2026-12-05'), true, 'sleeps after a missed day');
  assert.equal(E.shiftDay('2026-03-01', -1), '2026-02-28');

  // Buying, opening: never duplicates, pity guarantee, refunds coins when everything is owned
  let poor = { ...E.emptyInventory(), coins: 99 };
  assert.equal(E.buyBox(poor).error, 'coins');
  let rich = E.buyBox({ ...E.emptyInventory(), coins: 250 }).inv;
  assert.equal(rich.coins, 150); assert.equal(rich.boxes, 1);
  assert.equal(E.openBox(E.emptyInventory()).error, 'noBox');
  let box = { ...E.emptyInventory(), boxes: 99 };
  const seen = new Set();
  let sinceEpic = 0;
  for (let i = 0; i < 99; i++) {
    const o = E.openBox(box, lcg(1000 + i));
    box = o.inv;
    const p = o.prize;
    if (p.type !== 'coins' && p.type !== 'boost') { const k = p.type + p.id; assert.ok(!seen.has(k), 'no duplicate ' + k); seen.add(k); }
    sinceEpic = p.rarity === 'epic' || p.rarity === 'legendary' ? 0 : sinceEpic + 1;
    assert.ok(sinceEpic < E.PITY, 'pity: epic+ within 10 boxes');
  }
  assert.equal(box.boxes, 0);
  const full = E.sanitizeInventory({ ...E.emptyInventory(), boxes: 3, shieldBoost: 5, owned: Object.fromEntries(['dice', 'acc', 'trail', 'dance'].map((s) => [s, CATALOG[s].map((x) => x.id)])), pets: Object.fromEntries(PET_IDS.map((id) => [id, { xp: 0 }])) });
  const o3 = E.openBox(full, () => 0.01);
  assert.equal(o3.prize.type, 'coins'); assert.ok(o3.inv.coins > 0, 'everything owned -> coins');

  // Eggs hatch after 3 right answers, the active buddy grows through stages
  let eg = { ...E.emptyInventory(), eggs: [{ pet: 'lion', progress: 0 }, { pet: 'owl', progress: 0 }] };
  eg = E.rewardGame(eg, { gameId: 'e1', mode: 'local', level: 1, stars: 1, passed: false, me: { correct: 4, ladders: 0, rank: 2 }, today: '2026-12-01' }).inv;
  assert.ok(eg.pets.lion, 'egg hatched'); assert.equal(eg.activePet, 'lion', 'first hatched buddy becomes active');
  assert.equal(eg.eggs[0].progress, 1, 'extra answers go to the next egg'); assert.deepEqual(eg.newHatch, ['lion']);
  assert.equal(petStage(14), 0); assert.equal(petStage(15), 1); assert.equal(petStage(50), 2); assert.equal(petStage(120), 3);

  // Equip only owned; boost used once at game start
  assert.equal(E.equip(E.emptyInventory(), 'acc', 'crown').equipped.acc, null);
  let bo = E.armBoost({ ...E.emptyInventory(), shieldBoost: 1 }, true);
  assert.equal(bo.boostArmed, true);
  const used = E.consumeBoost(bo); assert.equal(used.used, true); assert.equal(used.inv.shieldBoost, 0);
  assert.equal(E.consumeBoost(used.inv).used, false);
  assert.equal(E.armBoost(E.emptyInventory(), true).boostArmed, false, 'no boost to arm');
}

// ---------- Buddy powers in the game ----------
{
  const owner = (powers) => createGame({ mode: 'local', settings: { ...DEFAULT_SETTINGS, questionFrequency: 'learning' }, players: [{ name: 'A', avatar: 'girl', color: 'red', pet: 'cat', powers }, { name: 'B', avatar: 'boy', color: 'blue' }] });
  // lucky: 2 dice, keep the bigger; once only
  let g = owner(['lucky']);
  g = usePower(g, 'lucky'); assert.deepEqual(g.players[0].powers, []); assert.equal(usePower(g, 'lucky'), g, 'once per game');
  g = roll(g, () => 0.99, 1); assert.equal(g.lastMove.dice, 6); assert.deepEqual(g.lastMove.luckyDice, [1, 6]);
  // plusOne
  g = owner(['plusOne']); g = usePower(g, 'plusOne'); g = roll(g, Math.random, 2);
  assert.equal(g.players[0].position, 3); assert.equal(g.lastMove.bonus, 1);
  // halfSnake: snake 30 -> 10 becomes 30 -> 20; armed until a snake comes
  g = owner(['halfSnake']); g.players[0].position = 24; g = usePower(g, 'halfSnake'); g = roll(g, Math.random, 6);
  assert.equal(g.players[0].position, 20); assert.equal(g.pending.half, true);
  // roar without boss = shield; cannot when already shielded
  g = owner(['roar']); g = usePower(g, 'roar'); assert.equal(g.players[0].shield, true);
  g = owner(['roar']); g.players[0].shield = true; assert.equal(canUsePower(g, 'roar'), false);
  // roar on level 4 chases the boss
  g = createGame({ mode: 'local', settings: applyLevel({ ...DEFAULT_SETTINGS, level: 4 }), players: [{ name: 'A', avatar: 'girl', color: 'red', pet: 'lion', powers: ['roar'] }, { name: 'B', avatar: 'boy', color: 'blue' }] });
  const bp = g.boss.pos; g = usePower(g, 'roar'); assert.notEqual(g.boss.pos, bp); assert.ok(boardFor(4).bossCells.includes(g.boss.pos));
  // quiz powers: fifty hides 2 wrong answers (they cannot be chosen), hint, retry replaces a wrong answer
  g = owner(['fifty', 'hint', 'retry']);
  const qc = boardFor(1).quizCells[0]; g.players[0].position = qc - 1; g = roll(g, Math.random, 1);
  assert.equal(g.pending.kind, 'quiz'); assert.equal(canUsePower(g, 'retry'), false, 'retry only after a wrong answer');
  g = usePower(g, 'fifty'); assert.equal(g.pending.hidden.length, 2);
  const q = getQuestion(g.pending.questionId); const right = correctIndex(g.pending, q);
  assert.ok(!g.pending.hidden.includes(right), 'right answer never removed');
  assert.equal(answerQuiz(g, g.pending.hidden[0]), g, 'removed answer cannot be chosen');
  g = usePower(g, 'hint'); assert.equal(g.pending.hint, true);
  const wrong = [0, 1, 2, 3].find((i) => i !== right && !g.pending.hidden.includes(i));
  g = answerQuiz(g, wrong); assert.equal(g.players[0].answered, 1);
  g = usePower(g, 'retry'); assert.equal(g.pending.answered, null); assert.equal(g.players[0].answered, 0);
  g = answerQuiz(g, right); assert.equal(g.players[0].correct, 1); assert.equal(g.players[0].answered, 1, 'counted once');
  assert.equal(canUsePower(g, 'retry'), false);
  // the other player and bots cannot use powers
  g = owner(['lucky']); g.turn = 1; assert.equal(canUsePower(g, 'lucky'), false);
  const bot = createGame({ mode: 'single', settings: DEFAULT_SETTINGS, players: [{ name: 'A', avatar: 'girl', color: 'red' }, { name: 'C', avatar: 'robot', color: 'blue', isBot: true, pet: 'cat', powers: ['lucky'] }] });
  assert.deepEqual(bot.players[1].powers, [], 'bots get no powers');
}

console.log(`OK: ${games} full games + rule checks passed`);
