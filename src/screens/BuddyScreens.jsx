import { useEffect, useMemo, useRef, useState } from 'react';
import { Screen, Sheet, Dice, Avatar } from '../components/Layout.jsx';
import { petUri, petShadowUri, eggUri } from '../art/pets.js';
import { PETS, PET_BY_ID, PET_GROUPS, STARTER_PETS, PET_STAGES, STAGE_KEYS, SOUND_WORD, POWER_ICON, petStage, toNextStage } from '../data/pets.js';
import { BOX_DICE, ACCESSORIES, TRAILS, DANCES, RARITIES, RARITY_CHANCE, RARITY_ICON, TRAIL_EMOJI, BOOST_MAX } from '../data/collectibles.js';
import {
  BOX_PRICE, PITY, EGG_HATCH, isAsleep, chooseStarter, setActivePet, clearNewHatch, openBox, buyBox, equip, armBoost, ownedPetCount, TOTAL_PETS
} from '../engine/economy.js';
import { petSound, boxSfx } from '../services/sound.js';
import { haptic } from '../services/haptics.js';
import { t } from '../i18n/index.js';

const TIPS = 10;

export function PetImg({ id, stage = 0, sleeping = false, size = 96, className = '' }) {
  return <img className={`pet-img ${className}`} src={petUri(id, stage, sleeping)} alt={t(`pet_${id}`)} width={size} height={size} draggable="false" />;
}

function RarityChip({ rarity }) {
  return <span className={`rarity-chip r-${rarity}`}>{RARITY_ICON[rarity]} {t(`r_${rarity}`)}</span>;
}

function PowerList({ powers }) {
  return (
    <div className="power-list">
      {powers.map((pw) => (
        <div key={pw} className="power-row">
          <span className="power-icon">{POWER_ICON[pw]}</span>
          <span><strong>{t(`pw_${pw}`)}</strong><small>{t(`pw_${pw}_x`)}</small></span>
        </div>
      ))}
    </div>
  );
}

// ---------- Home: buddy, box and coins at a glance ----------
export function HomeTiles({ inv, today, onBuddy, onTreasure }) {
  const pet = inv.activePet;
  const sleeping = isAsleep(inv, today);
  const stage = pet ? petStage(inv.pets[pet].xp) : 0;
  const picked = !!pet || inv.eggs.length > 0;
  return (
    <div className={`home-tiles ${picked ? 'single' : ''}`}>
      {!picked && <button className={`home-tile buddy-tile ${!pet && !inv.eggs.length ? 'pick-me' : ''}`} onClick={onBuddy}>
        {pet ? <PetImg id={pet} stage={stage} sleeping={sleeping} size={46} /> : inv.eggs.length ? <img src={eggUri(PET_BY_ID[inv.eggs[0].pet].rarity, inv.eggs[0].progress)} width="46" height="46" alt="" /> : <span className="tile-emoji">🐾</span>}
        <span className="tile-text">
          <strong>{pet ? t(`pet_${pet}`) : t('tile_choose')}</strong>
          <small>{pet ? (sleeping ? `😴 ${t('tile_sleep')}` : t(STAGE_KEYS[stage])) : t('tile_buddy')}</small>
        </span>
        {!!inv.newHatch.length && <i className="tile-dot" />}
      </button>}
      <button className="home-tile box-tile" onClick={onTreasure}>
        <span className="tile-emoji">🎁</span>
        <span className="tile-text"><strong>{t('tile_box')}</strong><small>{inv.boxes} · 🪙 {inv.coins}</small></span>
        {inv.boxes > 0 && <i className="tile-badge">{inv.boxes}</i>}
      </button>
    </div>
  );
}

// ---------- Profile button (home top bar): the buddy's face, opens My Profile ----------
export function ProfileButton({ inv, today, onClick }) {
  const pet = inv.activePet;
  if (!pet && !inv.eggs.length) return null; // not chosen yet: the glowing home tile asks for it
  const stage = pet ? petStage(inv.pets[pet].xp) : 0;
  return (
    <button className="round-btn profile-btn" onClick={onClick} aria-label={t('profile_title')}>
      {pet
        ? <PetImg id={pet} stage={stage} sleeping={isAsleep(inv, today)} size={34} />
        : <img src={eggUri(PET_BY_ID[inv.eggs[0].pet].rarity, inv.eggs[0].progress)} width="30" height="30" alt="" />}
      {!!inv.newHatch.length && <i className="tile-dot" />}
    </button>
  );
}

// ---------- Buddy follows your taps: pops up by the finger, hops, disappears ----------
const FOLLOW_MS = 1150;
export function PetCompanion({ inv, today }) {
  const [pops, setPops] = useState([]);
  const last = useRef(0);
  const seq = useRef(0);
  const timers = useRef([]);
  const pet = inv.activePet;
  const stage = pet ? petStage(inv.pets[pet].xp) : 0;
  const sleeping = isAsleep(inv, today);
  useEffect(() => {
    const onDown = (e) => {
      const el = e.target && e.target.closest ? e.target.closest('button, a, [role="button"], [role="radio"], .square') : null;
      if (!el || el.disabled) return;
      const now = Date.now();
      if (now - last.current < 400) return; // fast taps (or double taps) show it once
      last.current = now;
      const w = window.innerWidth, h = window.innerHeight;
      const x = Math.min(w - 36, Math.max(36, e.clientX));
      const y = e.clientY > 120 ? e.clientY - 62 : Math.min(h - 40, e.clientY + 62); // above the finger, below it near the top
      const id = ++seq.current;
      setPops((p) => [...p.slice(-1), { id, x, y, flip: x > w / 2 }]);
      timers.current.push(setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), FOLLOW_MS));
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);
  if (!pet) return null;
  return (
    <div className="pet-follow" aria-hidden="true">
      {pops.map((p) => (
        <span key={p.id} className={`pf ${p.flip ? 'flip' : ''} ${sleeping ? 'sleepy' : ''}`} style={{ left: p.x, top: p.y }}>
          <img src={petUri(pet, stage, sleeping)} width="58" height="58" alt="" draggable="false" />
          {sleeping && <b>💤</b>}
        </span>
      ))}
    </div>
  );
}

// ---------- My Immunity Buddy ----------
export function BuddyScreen({ inv, today, onInv, onBack, onDaily, dailyDone, reduceMotion }) {
  const [dance, setDance] = useState(0);
  const [pick, setPick] = useState(null); // starter being looked at, before it is confirmed
  const [bubble, setBubble] = useState(null);
  const tipRef = useRef(Math.floor(Math.random() * TIPS));
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pet = inv.activePet ? PET_BY_ID[inv.activePet] : null;
  const xp = pet ? inv.pets[pet.id].xp : 0;
  const stage = petStage(xp);
  const sleeping = isAsleep(inv, today);
  const next = toNextStage(xp);
  const hasAny = ownedPetCount(inv) > 0 || inv.eggs.length > 0;

  const tap = () => {
    if (!pet) return;
    clearTimeout(timer.current);
    haptic.tap();
    if (sleeping) {
      petSound('snore');
      setBubble(t('sleep_bubble'));
    } else {
      petSound(pet.sound);
      tipRef.current = (tipRef.current + 1) % TIPS;
      setBubble(`${SOUND_WORD[pet.sound]} ${t(`pet_tip${tipRef.current + 1}`)}`);
      if (!reduceMotion) setDance((d) => d + 1);
    }
    timer.current = setTimeout(() => setBubble(null), 3200);
  };

  const hatchedId = inv.newHatch[0];

  if (!hasAny) {
    return (
      <Screen
        title={t('starter_title')}
        subtitle={t('starter_sub')}
        onBack={onBack}
        footer={
          <button className="btn primary big" disabled={!pick} onClick={() => { if (!pick) return; onInv(chooseStarter(inv, pick, today)); haptic.correct(); }}>
            {pick ? t('starter_pick_name', { name: t(`pet_${pick}`) }) : t('starter_tap')}
          </button>
        }
      >
        <div className="starter-grid" role="radiogroup" aria-label={t('starter_title')}>
          {STARTER_PETS.map((id) => {
            const p = PET_BY_ID[id];
            const on = pick === id;
            return (
              <button
                key={id}
                role="radio"
                aria-checked={on}
                className={`starter-tile ${on ? 'on' : ''}`}
                onClick={() => { setPick(id); petSound(p.sound); haptic.tap(); }}
              >
                {on && <span className="starter-check">✓</span>}
                <PetImg id={id} stage={0} size={96} className={on ? 'idle' : ''} />
                <strong>{t(`pet_${id}`)}</strong>
                <small>{p.powers.map((pw) => `${POWER_ICON[pw]} ${t(`pw_${pw}`)}`).join(' · ')}</small>
              </button>
            );
          })}
        </div>
        {pick && <PowerList powers={PET_BY_ID[pick].powers} />}
      </Screen>
    );
  }

  return (
    <Screen title={t('profile_title')} subtitle={t('buddy_sub')} onBack={onBack}>
      {pet ? (
        <section className={`card buddy-hero stage-${stage}`}>
          <button className="buddy-stage" onClick={tap} aria-label={t('tap_hint')}>
            {bubble && <span className="pet-bubble" key={bubble}>{bubble}</span>}
            <PetImg id={pet.id} stage={stage} sleeping={sleeping} size={190} className={`${sleeping ? 'sleeping' : 'idle'} ${dance ? `dance-${dance % 2}` : ''}`} key={`${pet.id}-${dance}`} />
            {sleeping && <span className="zzz">💤</span>}
          </button>
          <small className="tap-hint">👆 {t('tap_hint')}</small>
          <div className="buddy-name">
            <strong>{t(`pet_${pet.id}`)}</strong>
            <RarityChip rarity={pet.rarity} />
          </div>
          <div className="stage-row">
            {STAGE_KEYS.map((k, i) => <span key={k} className={`stage-pill ${i <= stage ? 'on' : ''}`}>{t(k)}</span>)}
          </div>
          <div className="progress-bar"><i style={{ width: `${next == null ? 100 : ((xp - PET_STAGES[stage]) / (PET_STAGES[stage + 1] - PET_STAGES[stage])) * 100}%` }} /></div>
          <small className="stage-next">{next == null ? t('stage_max') : t('stage_next', { n: next, stage: t(STAGE_KEYS[stage + 1]) })}</small>
          <div className={`fed-box ${sleeping ? 'sleep' : ''}`}>
            <span>{sleeping ? t('fed_sleep') : inv.fedOn === today ? t('fed_today') : t('fed_ok')}</span>
            {!dailyDone && <button className="btn ghost-btn small-btn" onClick={onDaily}>{t('fed_go')}</button>}
          </div>
          <small className="hint feed-rules">🍎 {t('feed_rules')}</small>
          <div className="label">{t('power_title')}</div>
          <PowerList powers={pet.powers} />
        </section>
      ) : null}

      {inv.eggs.length > 0 && (
        <section className="card">
          <div className="label">{t('eggs_title')}</div>
          <div className="egg-row">
            {inv.eggs.map((e, i) => (
              <div key={e.pet} className={`egg-item ${i === 0 ? 'first' : ''}`}>
                <img src={eggUri(PET_BY_ID[e.pet].rarity, e.progress)} width="64" height="64" alt="" />
                <small>{i === 0 ? t('egg_progress', { n: e.progress, total: EGG_HATCH }) : t('egg_wait')}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="label">{t('change_buddy')} · {t('collection_count', { n: ownedPetCount(inv), total: TOTAL_PETS })}</div>
        <small className="hint change-hint">{t('change_buddy_x')}</small>
        {PET_GROUPS.map((gr) => (
          <div key={gr} className="pet-group">
            <small className="group-label">{t(`pg_${gr}`)}</small>
            <div className="pet-grid">
              {PETS.filter((p) => p.group === gr).map((p) => {
                const own = inv.pets[p.id];
                const egg = inv.eggs.some((e) => e.pet === p.id);
                const active = inv.activePet === p.id;
                return (
                  <button
                    key={p.id}
                    className={`pet-cell r-${p.rarity} ${own ? 'own' : 'locked'} ${active ? 'active' : ''}`}
                    disabled={!own || active}
                    onClick={() => { onInv(setActivePet(inv, p.id)); petSound(p.sound); }}
                    title={own ? t(`pet_${p.id}`) : t('locked_pet')}
                  >
                    {own ? <PetImg id={p.id} stage={petStage(own.xp)} size={56} /> : egg ? <img src={eggUri(p.rarity, 0)} width="56" height="56" alt="" /> : <img src={petShadowUri(p.id)} width="56" height="56" alt="" />}
                    <small>{own ? t(`pet_${p.id}`) : '?'}</small>
                    {active && <i className="pet-check">✔</i>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <small className="hint">{t('collection_tip')}</small>
      </section>

      {hatchedId && (
        <Sheet tone="ladder">
          <div className="hatch-art"><PetImg id={hatchedId} stage={0} size={150} /></div>
          <h2>{t('hatched_title')}</h2>
          <p><strong>{t(`pet_${hatchedId}`)}</strong> · <RarityChip rarity={PET_BY_ID[hatchedId].rarity} /></p>
          <PowerList powers={PET_BY_ID[hatchedId].powers} />
          <button className="btn primary big" onClick={() => { petSound(PET_BY_ID[hatchedId].sound); onInv(clearNewHatch(inv)); }}>{t('hatched_btn')}</button>
        </Sheet>
      )}
    </Screen>
  );
}

// ---------- Mystery Box: calm, premium opening ----------
function PrizeArt({ prize }) {
  switch (prize.type) {
    case 'dice': return <Dice value={6} size={84} skin={prize.id} />;
    case 'acc': return <Avatar id="child" color="teal" size={110} acc={prize.id} />;
    case 'trail': return <span className="prize-emoji">{prize.id === 'bubbles' ? '🫧' : TRAIL_EMOJI[prize.id]}</span>;
    case 'dance': return <Avatar id="girl" color="pink" size={110} className={`dance-${prize.id} dance-preview`} />;
    case 'egg': return <img src={eggUri(prize.rarity, 0)} width="120" height="120" alt="" />;
    case 'boost': return <span className="prize-emoji">🛡️</span>;
    default: return <span className="prize-emoji">🪙</span>;
  }
}

function prizeName(prize) {
  switch (prize.type) {
    case 'dice': return `${t('cat_dice')}: ${t(`dice_${prize.id}`)}`;
    case 'acc': return t(`acc_${prize.id}`);
    case 'trail': return `${t('cat_trail')}: ${t(`trail_${prize.id}`)}`;
    case 'dance': return `${t('cat_dance')}: ${t(`dance_${prize.id}`)}`;
    case 'egg': return t('prize_egg');
    case 'boost': return t('prize_boost');
    default: return t('prize_coins', { n: prize.coins });
  }
}

function BoxOpening({ prize, boxesLeft, onClose, onAgain, reduceMotion }) {
  const [phase, setPhase] = useState(reduceMotion ? 'reveal' : 'shake');
  useEffect(() => {
    if (reduceMotion) { boxSfx.open(prize.rarity); return undefined; }
    boxSfx.shake();
    haptic.tap();
    const a = setTimeout(() => { setPhase('open'); boxSfx.open(prize.rarity); haptic.correct(); }, 950);
    const b = setTimeout(() => setPhase('reveal'), 1550);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [prize, reduceMotion]);
  return (
    <div className="box-stage" role="dialog" aria-modal="true" style={{ '--rc': `var(--r-${prize.rarity})` }}>
      <div className={`box-light ${phase !== 'shake' ? 'on' : ''}`} />
      <div className={`mystery-box ${phase}`} aria-hidden="true">
        <span className="box-lid" />
        <span className="box-body"><i /></span>
      </div>
      {phase === 'reveal' && (
        <div className="prize">
          <div className="prize-art"><PrizeArt prize={prize} /></div>
          <RarityChip rarity={prize.rarity} />
          <h2>{prizeName(prize)}</h2>
          <p className="prize-note">{prize.type === 'coins' ? t('reveal_coins') : prize.type === 'egg' ? t('egg_note', { n: EGG_HATCH }) : t('reveal_new')}</p>
          <div className="prize-actions">
            {boxesLeft > 0 && <button className="btn ghost-btn big" onClick={onAgain}>{t('reveal_again', { n: boxesLeft })}</button>}
            <button className="btn primary big" onClick={onClose}>{t('reveal_ok')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ItemRow({ title, items, owned, equippedId, onEquip, render, canRemove = true }) {
  const mine = items.filter((it) => owned.includes(it.id));
  return (
    <section className="card setting">
      <div className="label">{title} · {mine.length}/{items.length}</div>
      {mine.length === 0 ? <small className="hint">{t('tr_none')}</small> : (
        <div className="item-grid">
          {mine.map((it) => {
            const on = equippedId === it.id;
            return (
              <button key={it.id} className={`item-cell ${on ? 'on' : ''} r-${it.rarity}`} onClick={() => onEquip(on && canRemove ? null : it.id)}>
                {render(it)}
                <small>{on ? t('tr_equipped') : t('tr_equip')}</small>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function TreasureScreen({ inv, onInv, prefs, setPrefs, onBack, reduceMotion }) {
  const [prize, setPrize] = useState(null);
  const busy = useRef(false);

  // The prize is saved BEFORE the animation, so closing the app mid-opening never loses it.
  const open = () => {
    if (busy.current || inv.boxes <= 0) return;
    busy.current = true;
    const r = openBox(inv);
    if (r.error) { busy.current = false; return; }
    onInv(r.inv);
    setPrize({ ...r.prize, key: Date.now() });
  };
  useEffect(() => { busy.current = false; }, [prize]);

  const buy = () => {
    const r = buyBox(inv);
    if (!r.error) { onInv(r.inv); boxSfx.hatch(); haptic.correct(); }
  };

  const odds = useMemo(() => RARITIES.map((r) => ({ r, p: RARITY_CHANCE[r] })), []);
  const need = Math.max(0, BOX_PRICE - inv.coins);

  return (
    <Screen title={t('tr_title')} subtitle={t('tr_sub')} onBack={onBack}>
      <section className="card treasure-hero">
        <div className="wallet">
          <span className="coin-pill">🪙 {inv.coins}</span>
          <span className="coin-pill box">🎁 {inv.boxes}</span>
        </div>
        <div className="mystery-box idle" aria-hidden="true"><span className="box-lid" /><span className="box-body"><i /></span></div>
        <button className="btn primary big" disabled={inv.boxes <= 0} onClick={open}>{inv.boxes > 0 ? t('tr_open') : t('tr_noBox')}</button>
        <button className="btn ghost-btn big" disabled={need > 0} onClick={buy}>{need > 0 ? t('tr_need', { n: need }) : t('tr_buy', { n: BOX_PRICE })}</button>
        <small className="hint">{t('tr_pity', { n: PITY - inv.pity })}</small>
      </section>

      <section className="card">
        <div className="label">{t('tr_odds')}</div>
        <div className="odds">
          {odds.map(({ r, p }) => <span key={r} className={`odds-cell r-${r}`}>{RARITY_ICON[r]} {t(`r_${r}`)} <b>{p}%</b></span>)}
        </div>
        <small className="hint">{t('tr_fair')}</small>
      </section>

      <section className="card">
        <div className="label">{t('tr_earn_title')}</div>
        <p className="earn-line">{t('tr_earn_1')}</p>
        <p className="earn-line">{t('tr_earn_2')}</p>
        <p className="earn-line">{t('tr_earn_3')}</p>
        <small className="hint">{t('tr_free')}</small>
      </section>

      <ItemRow title={t('cat_dice')} items={BOX_DICE} owned={inv.owned.dice} equippedId={prefs.diceSkin} canRemove={false}
        onEquip={(id) => id && setPrefs({ ...prefs, diceSkin: id })} render={(it) => <Dice value={5} size={36} skin={it.id} />} />
      <ItemRow title={t('cat_acc')} items={ACCESSORIES} owned={inv.owned.acc} equippedId={inv.equipped.acc}
        onEquip={(id) => onInv(equip(inv, 'acc', id))} render={(it) => <Avatar id="child" color="teal" size={44} acc={it.id} />} />
      <ItemRow title={t('cat_trail')} items={TRAILS} owned={inv.owned.trail} equippedId={inv.equipped.trail}
        onEquip={(id) => onInv(equip(inv, 'trail', id))} render={(it) => <span className="item-emoji">{it.id === 'bubbles' ? '🫧' : TRAIL_EMOJI[it.id]}</span>} />
      <ItemRow title={t('cat_dance')} items={DANCES} owned={inv.owned.dance} equippedId={inv.equipped.dance}
        onEquip={(id) => onInv(equip(inv, 'dance', id))} render={(it) => <span className="item-emoji">💃</span>} />

      <section className="card setting row">
        <div>
          <strong>{t('boost_have', { n: inv.shieldBoost, max: BOOST_MAX })}</strong>
          <small>{inv.boostArmed ? t('boost_armed') : t('boost_x')}</small>
        </div>
        <button className={`toggle ${inv.boostArmed ? 'on' : ''}`} disabled={inv.shieldBoost <= 0} onClick={() => onInv(armBoost(inv, !inv.boostArmed))} aria-pressed={inv.boostArmed} aria-label={t('boost_arm')}><span /></button>
      </section>

      {prize && (
        <BoxOpening
          key={prize.key}
          prize={prize}
          boxesLeft={inv.boxes}
          reduceMotion={reduceMotion}
          onClose={() => setPrize(null)}
          onAgain={() => { setPrize(null); setTimeout(open, 50); }}
        />
      )}
    </Screen>
  );
}

// ---------- Win party: the buddy dances when player 1 wins ----------
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * 360, d: 70 + (i % 3) * 18, delay: (i % 7) * 0.12 }));

export function WinParty({ pet, stage = 0, avatar, color, acc, title, sound = true }) {
  useEffect(() => {
    const p = PET_BY_ID[pet];
    if (!p || !sound) return undefined;
    petSound(p.sound);
    const a = setTimeout(() => petSound(p.sound), 1100);
    const b = setTimeout(() => petSound(p.sound), 2400);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [pet, sound]);
  if (!PET_BY_ID[pet]) return null;
  return (
    <div className="win-party" aria-hidden="true">
      <div className="party-glow" />
      <div className="party-sparks">
        {SPARKS.map((s, i) => (
          <i key={i} style={{ '--a': `${s.a}deg`, '--d': `${s.d}px`, animationDelay: `${s.delay}s` }}>{i % 3 === 0 ? '✨' : i % 3 === 1 ? '⭐' : '🌸'}</i>
        ))}
      </div>
      <div className="party-stage">
        {avatar && <span className="party-av"><Avatar id={avatar} color={color} size={78} acc={acc} /></span>}
        <span className="party-pet"><PetImg id={pet} stage={stage} size={140} /></span>
      </div>
      {title && <div className="party-title">{title}</div>}
    </div>
  );
}

// Player 1 did not win: the buddy is happy for the winner (calm, no dancing) and cheers player 1 up.
export function BuddyComfort({ pet, stage = 0, line }) {
  if (!PET_BY_ID[pet]) return null;
  return (
    <div className="buddy-comfort">
      <span className="comfort-pet"><PetImg id={pet} stage={stage} size={92} /></span>
      <span className="comfort-bubble">{line}</span>
    </div>
  );
}
// Flowers, petals and sparkles falling over the whole screen.
const RAIN = ['🌸', '🌼', '🌺', '✨', '🎉', '🌷', '⭐', '🎊'];
export function FlowerRain({ count = 34 }) {
  const drops = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    e: RAIN[i % RAIN.length],
    dur: `${3.2 + ((i * 13) % 20) / 10}s`,
    delay: `${((i * 7) % 25) / 10}s`,
    size: `${1.1 + ((i * 11) % 9) / 10}rem`
  })), [count]);
  return (
    <div className="flower-rain" aria-hidden="true">
      {drops.map((d, i) => <i key={i} style={{ left: d.left, animationDuration: d.dur, animationDelay: d.delay, fontSize: d.size }}>{d.e}</i>)}
    </div>
  );
}

// ---------- Results: what this game earned ----------
export function RewardsCard({ summary, onOpenBox }) {
  if (!summary || summary.already) return null;
  const { coins, boxes, xp, stageUp, hatched } = summary;
  if (!coins && !boxes && !xp && !hatched.length && !summary.fed) return null;
  return (
    <section className="card rewards-card">
      <div className="label">{t('rw_title')}</div>
      <div className="reward-lines">
        {coins > 0 && <span className="reward-line">{t('rw_coins', { n: coins })}</span>}
        {boxes > 0 && <span className="reward-line">{t('rw_boxes', { n: boxes })}</span>}
        {xp > 0 && summary.pet && <span className="reward-line"><PetImg id={summary.pet} stage={stageUp ? stageUp.stage : summary.petStage || 0} size={30} /> {t('rw_xp', { name: t(`pet_${summary.pet}`), n: xp })}</span>}
        {summary.fed && summary.pet && <span className="reward-line">{t('rw_fed', { name: t(`pet_${summary.pet}`) })}{summary.bonusXp ? ` · ${t('rw_bonus', { n: summary.bonusXp })}` : ''}</span>}
        {stageUp && <span className="reward-line big">{t('rw_stage', { name: t(`pet_${stageUp.pet}`), stage: t(STAGE_KEYS[stageUp.stage]) })}</span>}
        {hatched.map((id) => <span key={id} className="reward-line big"><PetImg id={id} size={34} /> {t('rw_hatch', { name: t(`pet_${id}`) })}</span>)}
      </div>
      {boxes > 0 && onOpenBox && <button className="btn primary" onClick={onOpenBox}>🎁 {t('rw_open')}</button>}
    </section>
  );
}
