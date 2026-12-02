import { boardFor, LADDER_POINTS, QUIZ_POINTS, FINISH_BONUS } from '../data/board.js';
import { levelInfo, COMBO_FROM, CHOOSE_REWARD_FROM, BOSS_LEVEL, COMBO_POINTS, BOSS_BACK } from '../data/levels.js';
import { rollDie } from './DiceEngine.js';
import { computeMove } from './MovementEngine.js';
import { nextTurnIndex, finishTarget } from './TurnManager.js';
import { pickQuestion, shuffledOrder, QUESTION_LIMITS, getQuestion } from '../services/QuestionService.js';

/*
 * Pure engine: every function takes a state and returns a NEW state.
 * A roll commits the whole result (dice, position, points, pending event) at once.
 * The UI only animates what is already saved, so an interrupted animation can
 * never cause a second roll or a second move.
 *
 * phase: AWAIT_ROLL -> roll -> AWAIT_ROLL (next player) | AWAIT_ACK (event pending)
 *        AWAIT_ACK  -> answerQuiz / chooseReward / ackEvent -> AWAIT_ROLL | OVER
 *
 * Level rules: each level has its own board and AMR topics.
 *   Level 2+: 3 right answers in a row = combo bonus points.
 *   Level 3+: after a right answer the player chooses the reward card.
 *   Level 4:  a Superbug boss sits on the board. Landing on it pushes you back.
 *             It moves after every round, to a square just ahead of the leader.
 */

const ALL_POWERS = ['lucky', 'plusOne', 'halfSnake', 'roar', 'hint', 'fifty', 'retry'];

export const DEFAULT_SETTINGS = {
  difficulty: 'normal',
  questionFrequency: 'standard',
  duration: 'standard',
  winningRule: 'exact_100',
  extraRollOnSix: false,
  language: 'en',
  sound: true,
  botLevel: 'medium',
  level: 1,
  quizPoints: QUIZ_POINTS
};

const QUIZ_STEP = { light: 3, standard: 2, learning: 1 };

export function quizCellsFor(settings) {
  const step = QUIZ_STEP[settings.questionFrequency] || 2;
  return boardFor(settings.level).quizCells.filter((_, i) => i % step === 0);
}

const boardOf = (s) => boardFor(s.settings.level);

// Puts the Superbug boss on a free square a little ahead of the leading player.
function moveBoss(s, rng) {
  if (!s.boss) return;
  const cells = boardOf(s).bossCells;
  const taken = new Set(s.players.map((p) => p.position));
  const leader = Math.max(0, ...s.players.filter((p) => p.status === 'active').map((p) => p.position));
  let options = cells.filter((c) => c >= leader + 3 && c <= leader + 10 && !taken.has(c) && c !== s.boss.pos);
  if (!options.length) options = cells.filter((c) => !taken.has(c) && c !== s.boss.pos);
  if (!options.length) return;
  s.boss.pos = options[Math.floor(rng() * options.length)];
  s.boss.moves += 1;
}

export function createGame({ mode, settings, players, seen = [] }) {
  const now = Date.now();
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  const s = {
    version: 2,
    id: `g${now}${Math.floor(Math.random() * 1e4)}`,
    mode,
    status: 'in_progress',
    settings: merged,
    players: players.map((p, i) => ({
      id: `p${i + 1}`,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      isBot: !!p.isBot,
      position: 0,
      points: 0,
      status: 'active',
      rank: null,
      finalRank: null,
      answered: 0,
      correct: 0,
      snakes: 0,
      ladders: 0,
      shield: !!p.boostShield,
      shieldsUsed: 0,
      combo: 0,
      combos: 0,
      bossHits: 0,
      // Player 1's extras from the collection (accessory, trail, win dance, buddy and its powers).
      acc: p.acc || null,
      trail: p.trail || null,
      dance: p.dance || null,
      pet: !p.isBot && p.pet ? p.pet : null,
      petStage: p.petStage || 0,
      powers: !p.isBot && Array.isArray(p.powers) ? p.powers.filter((x) => ALL_POWERS.includes(x)) : [],
      armed: {},
      powersUsed: 0
    })),
    turn: 0,
    phase: 'AWAIT_ROLL',
    moveNo: 0,
    asked: 0,
    usedQ: [...seen],
    pending: null,
    lastMove: null,
    extraTurn: null,
    boss: null,
    rankings: [],
    finalRanking: [],
    history: [],
    createdAt: now,
    updatedAt: now
  };
  if (merged.level === BOSS_LEVEL) {
    const cells = boardFor(BOSS_LEVEL).bossCells.filter((c) => c >= 12 && c <= 30);
    s.boss = { pos: cells[Math.floor(cells.length / 2)] || 20, moves: 0 };
  }
  return s;
}

const clone = (s) => {
  const c = JSON.parse(JSON.stringify(s));
  c.updatedAt = Date.now();
  return c;
};

export const currentPlayer = (s) => s.players[s.turn];

function endGameIfNeeded(s) {
  const activeLeft = s.players.filter((p) => p.status === 'active').length;
  const target = finishTarget(s.settings, s.players.length);
  if (s.rankings.length >= target || activeLeft === 0) {
    s.status = 'completed';
    s.phase = 'OVER';
    s.pending = null;
    const finished = s.rankings.map((id) => s.players.find((p) => p.id === id));
    const rest = s.players
      .filter((p) => p.status === 'active')
      .sort((a, b) => b.position - a.position || b.points - a.points);
    s.finalRanking = [...finished, ...rest].map((p) => p.id);
    s.finalRanking.forEach((id, i) => {
      s.players.find((p) => p.id === id).finalRank = i + 1;
    });
    return true;
  }
  return false;
}

// Next player's turn. When the turn wraps round, the boss (level 4) moves.
function passTurn(s, rng) {
  const prev = s.turn;
  s.turn = nextTurnIndex(s.players, s.turn);
  if (s.boss && s.turn <= prev) moveBoss(s, rng);
}

function advance(s, rng = Math.random) {
  if (endGameIfNeeded(s)) return;
  const mover = s.players.find((p) => p.id === s.lastMove?.playerId);
  const six = s.settings.extraRollOnSix && s.lastMove?.dice === 6;
  const reward = s.extraTurn && s.extraTurn === mover?.id; // right answer earned an extra roll
  const bonus = (six || reward) && mover && mover.status === 'active';
  s.extraTurn = null;
  if (!bonus) passTurn(s, rng);
  s.phase = 'AWAIT_ROLL';
  s.pending = null;
}

export function roll(state, rng = Math.random, forcedDice) {
  if (state.status !== 'in_progress' || state.phase !== 'AWAIT_ROLL') return state;
  const s = clone(state);
  const p = s.players[s.turn];
  if (p.status !== 'active') return state;
  const board = boardOf(s);

  let dice = forcedDice ?? rollDie(rng);
  // "Easy" computer plays gently: when it is far ahead of every human, it rolls twice and keeps the lower number.
  if (forcedDice == null && p.isBot && s.settings.botLevel === 'easy') {
    const humans = s.players.filter((x) => !x.isBot).map((x) => x.position);
    if (humans.length && p.position - Math.max(...humans) > 10) dice = Math.min(dice, rollDie(rng));
  }
  // Buddy powers armed before this roll.
  const armed = p.armed || (p.armed = {});
  let luckyDice = null;
  if (armed.lucky) {
    const second = rollDie(rng);
    luckyDice = [dice, second];
    dice = Math.max(dice, second);
    delete armed.lucky;
  }
  const stepBonus = armed.plusOne ? 1 : 0;
  delete armed.plusOne;
  s.moveNo += 1;
  const id = `m${s.moveNo}`;
  const from = p.position;
  const mv = computeMove(from, dice + stepBonus, s.settings.winningRule);
  let half = false;
  let snakeTo = null;

  let to = mv.landing;
  let jump = null;
  let pending = null;

  if (!mv.blocked) {
    // Only ONE snake/ladder/boss per move. Destinations never chain.
    const snake = board.snakes[mv.landing];
    const ladder = board.ladders[mv.landing];
    const onBoss = s.boss && mv.landing === s.boss.pos;
    if ((snake || onBoss) && p.shield) {
      // A Vaccine Shield blocks this superbug: the token stays on the square.
      p.shield = false;
      p.shieldsUsed += 1;
      pending = snake
        ? { id, kind: 'shielded', from: mv.landing, to: snake.to, lesson: snake.lesson, icon: snake.icon, color: snake.color }
        : { id, kind: 'bossBlocked', from: mv.landing };
      if (onBoss) moveBoss(s, rng);
    } else if (snake) {
      jump = 'snake';
      to = snake.to;
      snakeTo = snake.to;
      if (armed.halfSnake) {
        // Slow slide (buddy power): only half the way down.
        to = mv.landing - Math.ceil((mv.landing - snake.to) / 2);
        half = true;
        delete armed.halfSnake;
      }
      p.snakes += 1;
      pending = { id, kind: 'snake', from: mv.landing, to, lesson: snake.lesson, icon: snake.icon, color: snake.color, half };
    } else if (ladder) {
      jump = 'ladder';
      to = ladder.to;
      p.ladders += 1;
      p.points += LADDER_POINTS;
      pending = { id, kind: 'ladder', from: mv.landing, to, lesson: ladder.lesson, icon: ladder.icon, points: LADDER_POINTS };
    } else if (onBoss) {
      jump = 'boss';
      to = Math.max(1, mv.landing - BOSS_BACK);
      p.bossHits += 1;
      pending = { id, kind: 'boss', from: mv.landing, to };
      moveBoss(s, rng);
    } else if (
      quizCellsFor(s.settings).includes(mv.landing) &&
      s.asked < QUESTION_LIMITS[s.settings.questionFrequency]
    ) {
      const { question, reset } = pickQuestion(s.settings.difficulty, s.usedQ, rng, levelInfo(s.settings.level).categories);
      if (reset) s.usedQ = [];
      s.usedQ.push(question.id);
      s.asked += 1;
      pending = {
        id,
        kind: 'quiz',
        questionId: question.id,
        order: shuffledOrder(question.en.options.length, rng),
        answered: null
      };
    }
  }

  p.position = to;

  if (!mv.blocked && to === 100) {
    p.status = 'finished';
    s.rankings.push(p.id);
    p.rank = s.rankings.length;
    const bonus = FINISH_BONUS[p.rank - 1] ?? 0;
    p.points += bonus;
    pending = { id, kind: 'finish', rank: p.rank, bonus, via: jump };
  }

  s.lastMove = { id, playerId: p.id, dice, from, path: mv.path, landing: mv.landing, to, jump, blocked: mv.blocked, luckyDice, bonus: stepBonus, half, snakeTo };
  s.history.push({ ...s.lastMove, at: Date.now() });

  if (pending) {
    s.pending = pending;
    s.phase = 'AWAIT_ACK';
  } else {
    advance(s, rng);
  }
  return s;
}

// The current player did not roll in time: they lose this turn and the
// next active player goes. Their token does not move.
export function skipTurn(state, rng = Math.random) {
  if (state.status !== 'in_progress' || state.phase !== 'AWAIT_ROLL') return state;
  const s = clone(state);
  const p = s.players[s.turn];
  s.moveNo += 1;
  p.missed = (p.missed || 0) + 1;
  s.history.push({ id: `m${s.moveNo}`, playerId: p.id, skipped: true, at: Date.now() });
  passTurn(s, rng);
  return s;
}

// Index (in displayed order) of the correct option.
export function correctIndex(pending, question) {
  return pending.order.indexOf(question.answer);
}

function giveReward(s, p, reward) {
  if (reward === 'shield') p.shield = true;
  else s.extraTurn = p.id;
}

// A right answer earns a reward card: an extra roll, or a Vaccine Shield that
// blocks the next snake. From level 3 the player chooses which one. A wrong answer costs nothing.
export function answerQuiz(state, choice, rng = Math.random) {
  const pend = state.pending;
  if (!pend || pend.kind !== 'quiz' || pend.answered || state.phase !== 'AWAIT_ACK') return state;
  if (!Number.isInteger(choice) || choice < 0 || choice >= pend.order.length) return state;
  if (pend.hidden && pend.hidden.includes(choice)) return state; // removed by 50-50
  const q = getQuestion(pend.questionId, state.settings.language);
  const s = clone(state);
  const p = s.players[s.turn];
  const level = s.settings.level || 1;
  const correct = choice === correctIndex(pend, q);
  p.answered += 1;
  let points = 0;
  let reward = null;
  let combo = false;
  if (correct) {
    p.correct += 1;
    points = s.settings.quizPoints ?? QUIZ_POINTS;
    p.combo = (p.combo || 0) + 1;
    if (level >= COMBO_FROM && p.combo >= 3) {
      combo = true;
      points += COMBO_POINTS;
      p.combo = 0;
      p.combos = (p.combos || 0) + 1;
    }
    p.points += points;
    if (level >= CHOOSE_REWARD_FROM) reward = 'choose';
    else {
      reward = p.shield || rng() < 0.5 ? 'extra' : 'shield';
      giveReward(s, p, reward);
    }
  } else {
    p.combo = 0;
  }
  s.pending.answered = { choice, correct, points, reward, combo };
  return s;
}

// Level 3+: the player picks the reward after a right answer.
export function chooseReward(state, kind) {
  const a = state.pending?.answered;
  if (!a || a.reward !== 'choose' || !['extra', 'shield'].includes(kind)) return state;
  const s = clone(state);
  const p = s.players[s.turn];
  if (kind === 'shield' && p.shield) return state; // only one shield at a time
  giveReward(s, p, kind);
  s.pending.answered.reward = kind;
  return s;
}

// ---------- Buddy powers (player 1, once each per game) ----------
// Before a roll: lucky (2 dice, keep the bigger), plusOne (+1 square), halfSnake (next snake only
// halfway), roar (level 4: chase the boss far away; other levels: a Vaccine Shield).
// During a question: hint, fifty (remove 2 wrong answers), retry (try a wrong answer again).
export function canUsePower(state, power) {
  if (!state || state.status !== 'in_progress') return false;
  const p = state.players[state.turn];
  if (!p || p.isBot || !Array.isArray(p.powers) || !p.powers.includes(power)) return false;
  const armed = p.armed || {};
  const pend = state.pending;
  switch (power) {
    case 'lucky':
    case 'plusOne':
    case 'halfSnake':
      return state.phase === 'AWAIT_ROLL' && !armed[power];
    case 'roar':
      return state.phase === 'AWAIT_ROLL' && (state.boss ? true : !p.shield);
    case 'hint':
      return state.phase === 'AWAIT_ACK' && pend?.kind === 'quiz' && !pend.answered && !pend.hint;
    case 'fifty':
      return state.phase === 'AWAIT_ACK' && pend?.kind === 'quiz' && !pend.answered && !pend.hidden;
    case 'retry':
      return state.phase === 'AWAIT_ACK' && pend?.kind === 'quiz' && !!pend.answered && !pend.answered.correct && !pend.retried;
    default:
      return false;
  }
}

export function usePower(state, power, rng = Math.random) {
  if (!canUsePower(state, power)) return state;
  const s = clone(state);
  const p = s.players[s.turn];
  p.powers.splice(p.powers.indexOf(power), 1);
  p.powersUsed = (p.powersUsed || 0) + 1;
  p.armed = p.armed || {};
  const pend = s.pending;
  switch (power) {
    case 'lucky':
    case 'plusOne':
    case 'halfSnake':
      p.armed[power] = true;
      break;
    case 'roar':
      if (s.boss) {
        // The boss runs far ahead of the leader (or to the free square furthest away).
        const cells = boardOf(s).bossCells;
        const taken = new Set(s.players.map((x) => x.position));
        const leader = Math.max(0, ...s.players.filter((x) => x.status === 'active').map((x) => x.position));
        const far = cells.filter((c) => c >= leader + 15 && !taken.has(c) && c !== s.boss.pos);
        const free = cells.filter((c) => !taken.has(c) && c !== s.boss.pos);
        const options = far.length ? far : free.slice(-3);
        if (options.length) s.boss.pos = options[Math.floor(rng() * options.length)];
        s.roared = { by: p.id, to: s.boss.pos, moveNo: s.moveNo };
      } else {
        p.shield = true;
        s.roared = { by: p.id, shield: true, moveNo: s.moveNo };
      }
      break;
    case 'hint':
      pend.hint = true;
      break;
    case 'fifty': {
      const q = getQuestion(pend.questionId, s.settings.language);
      const right = correctIndex(pend, q);
      const wrong = pend.order.map((_, i) => i).filter((i) => i !== right);
      for (let i = wrong.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
      }
      pend.hidden = wrong.slice(0, 2).sort((a, b) => a - b);
      break;
    }
    case 'retry':
      // The wrong answer is replaced by the new one, so it is counted only once.
      p.answered = Math.max(0, p.answered - 1);
      pend.answered = null;
      pend.retried = true;
      break;
    default:
      break;
  }
  return s;
}

// Computer's reward choice: a shield if it has none, otherwise an extra roll.
export const botReward = (state) => (state.players[state.turn].shield ? 'extra' : 'shield');

export function ackEvent(state, rng = Math.random) {
  const pend = state.pending;
  if (!pend || state.phase !== 'AWAIT_ACK') return state;
  if (pend.kind === 'quiz' && (!pend.answered || pend.answered.reward === 'choose')) return state; // must answer (and choose) first
  const s = clone(state);
  s.pending = null;
  advance(s, rng);
  return s;
}

// Computer opponent's answer, as a displayed-order index.
export function botChoice(state, rng = Math.random) {
  const pend = state.pending;
  const q = getQuestion(pend.questionId, state.settings.language);
  const chance = { easy: 0.4, medium: 0.65, hard: 0.85 }[state.settings.botLevel] ?? 0.65;
  const right = correctIndex(pend, q);
  if (rng() < chance) return right;
  const wrong = pend.order.map((_, i) => i).filter((i) => i !== right);
  return wrong[Math.floor(rng() * wrong.length)];
}

export function buildResults(state) {
  return state.finalRanking.map((id) => {
    const p = state.players.find((x) => x.id === id);
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      isBot: p.isBot,
      rank: p.finalRank,
      finished: p.status === 'finished',
      position: p.position,
      points: p.points,
      answered: p.answered,
      correct: p.correct,
      accuracy: p.answered ? Math.round((p.correct / p.answered) * 100) : null,
      snakes: p.snakes,
      ladders: p.ladders,
      shieldsUsed: p.shieldsUsed || 0,
      combos: p.combos || 0,
      bossHits: p.bossHits || 0,
      powersUsed: p.powersUsed || 0
    };
  });
}
