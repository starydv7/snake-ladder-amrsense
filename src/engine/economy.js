// Coins, Mystery Boxes and Immunity Buddies. Pure functions: each takes the inventory
// and returns a NEW inventory (never changes the one it was given).
// Everything is earned by playing. Nothing is sold for real money.
import { RARITIES, RARITY_CHANCE, CATALOG, BOOST_MAX } from '../data/collectibles.js';
import { PET_BY_ID, PET_IDS, STARTER_PETS, petStage } from '../data/pets.js';

export const COINS = { correct: 5, ladder: 2, win: 20, threeStars: 30, daily: 10, streak7: 50 };
export const BOX_PRICE = 100;
export const PITY = 10; // at least one Epic or better in every 10 boxes
export const REFUND = { common: 15, rare: 30, epic: 60, legendary: 150 };
export const EGG_HATCH = 3; // right answers to hatch an egg
export const DAILY_GAME_BOXES = 3; // boxes from repeat level passes, per day
export const MAX_COINS = 999999;
export const MAX_BOXES = 99;
const MAX_EGGS = 10;
const KEEP_IDS = 200;

const SLOTS = ['dice', 'acc', 'trail', 'dance'];
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(+v) ? +v : 0)));
const uniq = (a, ok) => [...new Set((Array.isArray(a) ? a : []).filter(ok))];
const known = (slot) => (id) => CATALOG[slot].some((x) => x.id === id);
const isPet = (id) => !!PET_BY_ID[id];
const dateOk = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);

export function emptyInventory() {
  return {
    v: 1,
    coins: 0,
    boxes: 0,
    pity: 0,
    opened: 0,
    owned: { dice: [], acc: [], trail: [], dance: [] },
    equipped: { acc: null, trail: null, dance: null },
    shieldBoost: 0,
    boostArmed: false,
    pets: {},
    eggs: [],
    activePet: null,
    fedOn: null,
    newHatch: [],
    rewardedGames: [],
    rewardedDays: [],
    passBoxLevels: [],
    starBoxLevels: [],
    gameBoxDay: null,
    gameBoxCount: 0
  };
}

// Repairs saved data: unknown ids, wrong types, negative numbers, broken links.
export function sanitizeInventory(raw) {
  const e = emptyInventory();
  if (!raw || typeof raw !== 'object') return e;
  const inv = { ...e };
  inv.coins = int(raw.coins, 0, MAX_COINS);
  inv.boxes = int(raw.boxes, 0, MAX_BOXES);
  inv.pity = int(raw.pity, 0, PITY - 1);
  inv.opened = int(raw.opened, 0, 1e7);
  inv.owned = Object.fromEntries(SLOTS.map((s) => [s, uniq(raw.owned?.[s], known(s))]));
  const eq = raw.equipped || {};
  inv.equipped = {
    acc: inv.owned.acc.includes(eq.acc) ? eq.acc : null,
    trail: inv.owned.trail.includes(eq.trail) ? eq.trail : null,
    dance: inv.owned.dance.includes(eq.dance) ? eq.dance : null
  };
  inv.shieldBoost = int(raw.shieldBoost, 0, BOOST_MAX);
  inv.boostArmed = !!raw.boostArmed && inv.shieldBoost > 0;
  inv.pets = {};
  if (raw.pets && typeof raw.pets === 'object') {
    for (const [id, p] of Object.entries(raw.pets)) if (isPet(id)) inv.pets[id] = { xp: int(p?.xp, 0, 1e6) };
  }
  inv.eggs = (Array.isArray(raw.eggs) ? raw.eggs : [])
    .filter((g) => g && isPet(g.pet) && !inv.pets[g.pet])
    .map((g) => ({ pet: g.pet, progress: int(g.progress, 0, EGG_HATCH - 1) }))
    .filter((g, i, a) => a.findIndex((h) => h.pet === g.pet) === i)
    .slice(0, MAX_EGGS);
  inv.activePet = inv.pets[raw.activePet] ? raw.activePet : Object.keys(inv.pets)[0] || null;
  inv.fedOn = dateOk(raw.fedOn) ? raw.fedOn : null;
  inv.newHatch = uniq(raw.newHatch, (id) => !!inv.pets[id]);
  inv.rewardedGames = uniq(raw.rewardedGames, (id) => typeof id === 'string').slice(-KEEP_IDS);
  inv.rewardedDays = uniq(raw.rewardedDays, dateOk).slice(-60);
  inv.passBoxLevels = uniq(raw.passBoxLevels, (n) => Number.isInteger(n) && n >= 1 && n <= 4);
  inv.starBoxLevels = uniq(raw.starBoxLevels, (n) => Number.isInteger(n) && n >= 1 && n <= 4);
  inv.gameBoxDay = dateOk(raw.gameBoxDay) ? raw.gameBoxDay : null;
  inv.gameBoxCount = int(raw.gameBoxCount, 0, DAILY_GAME_BOXES);
  return inv;
}

const clone = (inv) => JSON.parse(JSON.stringify(inv));

export function shiftDay(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

// A buddy sleeps when it was not fed today or yesterday. It never gets sick and never dies.
export function isAsleep(inv, today) {
  if (!inv.activePet || !inv.fedOn || !dateOk(today)) return false;
  return inv.fedOn !== today && inv.fedOn !== shiftDay(today, -1);
}

function addCoins(inv, n) { inv.coins = int(inv.coins + n, 0, MAX_COINS); }
function addBoxes(inv, n) { const before = inv.boxes; inv.boxes = int(inv.boxes + n, 0, MAX_BOXES); return inv.boxes - before; }

// Right answers grow the active buddy and crack the oldest egg.
function growWithAnswers(inv, n, today, out) {
  if (n <= 0) return;
  if (inv.activePet && inv.pets[inv.activePet]) {
    const p = inv.pets[inv.activePet];
    const before = petStage(p.xp);
    p.xp = int(p.xp + n, 0, 1e6);
    out.xp += n;
    const after = petStage(p.xp);
    if (after > before) out.stageUp = { pet: inv.activePet, stage: after };
  }
  let left = n;
  while (left > 0 && inv.eggs.length) {
    const egg = inv.eggs[0];
    const take = Math.min(left, EGG_HATCH - egg.progress);
    egg.progress += take;
    left -= take;
    if (egg.progress >= EGG_HATCH) {
      inv.eggs.shift();
      if (!inv.pets[egg.pet]) {
        inv.pets[egg.pet] = { xp: 0 };
        inv.newHatch.push(egg.pet);
        out.hatched.push(egg.pet);
        if (!inv.activePet) { inv.activePet = egg.pet; inv.fedOn = today; }
      }
    }
  }
}

const emptySummary = () => ({ coins: 0, boxes: 0, xp: 0, stageUp: null, hatched: [], already: false });

/**
 * Rewards for the phone owner (player 1) after a game.
 * me: player 1's result ({ correct, ladders, rank, isBot }). Camp games and bot results give nothing.
 * The same gameId is rewarded only once.
 */
export function rewardGame(input, { gameId, mode, level, stars, passed, me, today }) {
  const summary = emptySummary();
  if (!gameId || !me || me.isBot || mode === 'camp') return { inv: input, summary };
  if (input.rewardedGames.includes(gameId)) return { inv: input, summary: { ...summary, already: true } };
  const inv = clone(input);
  inv.rewardedGames = [...inv.rewardedGames, gameId].slice(-KEEP_IDS);
  const correct = int(me.correct, 0, 100);
  const coins = correct * COINS.correct + int(me.ladders, 0, 100) * COINS.ladder + (me.rank === 1 ? COINS.win : 0) + (stars === 3 ? COINS.threeStars : 0);
  const before = inv.coins;
  addCoins(inv, coins);
  summary.coins = inv.coins - before;
  const lv = int(level, 1, 4);
  if (passed) {
    if (!inv.passBoxLevels.includes(lv)) {
      inv.passBoxLevels.push(lv);
      summary.boxes += addBoxes(inv, 1);
    } else {
      if (inv.gameBoxDay !== today) { inv.gameBoxDay = today; inv.gameBoxCount = 0; }
      if (inv.gameBoxCount < DAILY_GAME_BOXES) {
        const got = addBoxes(inv, 1);
        if (got) { inv.gameBoxCount += 1; summary.boxes += got; }
      }
    }
  }
  if (stars === 3 && !inv.starBoxLevels.includes(lv)) {
    inv.starBoxLevels.push(lv);
    summary.boxes += addBoxes(inv, 1);
  }
  growWithAnswers(inv, correct, today, summary);
  // The buddy also eats from the game: a right answer, a win, or 100+ points feeds it.
  // A win and 100+ points also give extra growth (bonus food).
  const points = int(me.points, 0, 100000);
  const won = me.rank === 1;
  if (inv.activePet && inv.pets[inv.activePet]) {
    if (correct > 0 || won || points >= FEED.points) {
      inv.fedOn = dateOk(today) ? today : inv.fedOn;
      summary.fed = true;
    }
    const bonus = (won ? FEED.winXp : 0) + (points >= FEED.points ? FEED.pointsXp : 0);
    if (bonus > 0) {
      const p = inv.pets[inv.activePet];
      const before = petStage(p.xp);
      p.xp = int(p.xp + bonus, 0, 1e6);
      summary.xp += bonus;
      summary.bonusXp = bonus;
      const after = petStage(p.xp);
      if (after > before) summary.stageUp = { pet: inv.activePet, stage: after };
    }
  }
  return { inv, summary };
}

// Food from a game: a win gives +2 growth, 100 or more points gives +3 growth.
export const FEED = { points: 100, winXp: 2, pointsXp: 3 };

/** Rewards for the daily question. Once per date. Feeds the buddy even for a wrong answer. */
export function rewardDaily(input, { date, correct, streak }) {
  const summary = emptySummary();
  if (!dateOk(date)) return { inv: input, summary };
  if (input.rewardedDays.includes(date)) return { inv: input, summary: { ...summary, already: true } };
  const inv = clone(input);
  inv.rewardedDays = [...inv.rewardedDays, date].slice(-60);
  const before = inv.coins;
  addCoins(inv, COINS.daily);
  const st = int(streak, 0, 100000);
  if (st > 0 && st % 7 === 0) {
    addCoins(inv, COINS.streak7);
    summary.boxes += addBoxes(inv, 1);
    summary.streakBox = true;
  }
  summary.coins = inv.coins - before;
  if (inv.activePet) { inv.fedOn = date; summary.fed = true; }
  if (correct) growWithAnswers(inv, 1, date, summary);
  return { inv, summary };
}

export function buyBox(input) {
  if (input.coins < BOX_PRICE) return { inv: input, error: 'coins' };
  if (input.boxes >= MAX_BOXES) return { inv: input, error: 'full' };
  const inv = clone(input);
  inv.coins -= BOX_PRICE;
  inv.boxes += 1;
  return { inv, error: null };
}

function rollRarity(rng, forceEpic) {
  if (forceEpic) return rng() < RARITY_CHANCE.legendary / (RARITY_CHANCE.epic + RARITY_CHANCE.legendary) ? 'legendary' : 'epic';
  let r = rng() * 100;
  for (const k of RARITIES) {
    if (r < RARITY_CHANCE[k]) return k;
    r -= RARITY_CHANCE[k];
  }
  return 'common';
}

// Items of a rarity the player does not have yet.
function poolFor(inv, rarity) {
  const pool = [];
  for (const slot of SLOTS) for (const it of CATALOG[slot]) if (it.rarity === rarity && !inv.owned[slot].includes(it.id)) pool.push({ type: slot, id: it.id });
  if (inv.eggs.length < MAX_EGGS) {
    for (const it of CATALOG.pet) if (it.rarity === rarity && !inv.pets[it.id] && !inv.eggs.some((e) => e.pet === it.id)) pool.push({ type: 'egg', id: it.id });
  }
  if (rarity === 'common' && inv.shieldBoost < BOOST_MAX) pool.push({ type: 'boost', id: 'shield' });
  return pool;
}

/**
 * Opens one box. Never gives something already owned; if everything of the rolled rarity
 * is owned, coins are given instead. Every 10th box without Epic+ is forced to Epic+.
 */
export function openBox(input, rng = Math.random) {
  if (input.boxes <= 0) return { inv: input, prize: null, error: 'noBox' };
  const inv = clone(input);
  inv.boxes -= 1;
  inv.opened += 1;
  const forced = inv.pity >= PITY - 1;
  let rarity = rollRarity(rng, forced);
  let pool = poolFor(inv, rarity);
  // A forced Epic+ falls back to the other top rarity before giving coins.
  if (!pool.length && forced) {
    const other = rarity === 'epic' ? 'legendary' : 'epic';
    if (poolFor(inv, other).length) { rarity = other; pool = poolFor(inv, other); }
  }
  inv.pity = rarity === 'epic' || rarity === 'legendary' ? 0 : Math.min(PITY - 1, inv.pity + 1);
  if (!pool.length) {
    addCoins(inv, REFUND[rarity]);
    return { inv, prize: { type: 'coins', id: 'coins', rarity, coins: REFUND[rarity] }, error: null };
  }
  const pick = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  if (pick.type === 'egg') inv.eggs.push({ pet: pick.id, progress: 0 });
  else if (pick.type === 'boost') inv.shieldBoost += 1;
  else inv.owned[pick.type].push(pick.id);
  return { inv, prize: { ...pick, rarity }, error: null };
}

/** Puts on / takes off an accessory, trail or win dance. Only owned items. */
export function equip(input, slot, id) {
  if (!['acc', 'trail', 'dance'].includes(slot)) return input;
  if (id !== null && !input.owned[slot].includes(id)) return input;
  if (input.equipped[slot] === id) return input;
  const inv = clone(input);
  inv.equipped[slot] = id;
  return inv;
}

/** The free first buddy. Only when the player has no buddy and no egg yet. */
export function chooseStarter(input, petId, today) {
  if (!STARTER_PETS.includes(petId) || Object.keys(input.pets).length) return input;
  const inv = clone(input);
  inv.pets[petId] = { xp: 0 };
  inv.activePet = petId;
  inv.fedOn = dateOk(today) ? today : null;
  return inv;
}

export function setActivePet(input, petId) {
  if (!input.pets[petId] || input.activePet === petId) return input;
  const inv = clone(input);
  inv.activePet = petId;
  return inv;
}

export function clearNewHatch(input) {
  if (!input.newHatch.length) return input;
  const inv = clone(input);
  inv.newHatch = [];
  return inv;
}

export function armBoost(input, on) {
  const want = !!on && input.shieldBoost > 0;
  if (input.boostArmed === want) return input;
  const inv = clone(input);
  inv.boostArmed = want;
  return inv;
}

/** Called when a game starts: uses the armed boost once. */
export function consumeBoost(input) {
  if (!input.boostArmed || input.shieldBoost <= 0) return { inv: input, used: false };
  const inv = clone(input);
  inv.shieldBoost -= 1;
  inv.boostArmed = false;
  return { inv, used: true };
}

/** What player 1 brings into a game: accessory, trail, dance and the active buddy's powers. */
export function ownerExtras(inv) {
  const pet = inv.activePet && PET_BY_ID[inv.activePet] ? inv.activePet : null;
  return {
    acc: inv.equipped.acc,
    trail: inv.equipped.trail,
    dance: inv.equipped.dance,
    pet,
    petStage: pet ? petStage(inv.pets[pet].xp) : 0,
    powers: pet ? [...PET_BY_ID[pet].powers] : []
  };
}

export const ownedPetCount = (inv) => Object.keys(inv.pets).length;
export const TOTAL_PETS = PET_IDS.length;
