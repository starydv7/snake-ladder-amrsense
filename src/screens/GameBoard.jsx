import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import BoardSvg from '../components/BoardSvg.jsx';
import { Dice, Sheet, Avatar, Mascot } from '../components/Layout.jsx';
import { QuizScreen, SnakeAlert, LadderReward, FinishModal, ShieldSaved, BossBite, BossBlocked, LevelIntro } from './EventScreens.jsx';
import { roll, ackEvent, answerQuiz, botChoice, quizCellsFor, skipTurn, chooseReward, botReward, canUsePower, usePower } from '../engine/GameEngine.js';
import { PET_BY_ID, ROLL_POWERS, QUIZ_POWERS, POWER_ICON } from '../data/pets.js';
import { PetImg } from './BuddyScreens.jsx';
import { snakeSlidePoints, ladderClimbPoints, fitCellHeight, cellCenter } from '../engine/BoardEngine.js';
import { QUESTION_LIMITS } from '../services/QuestionService.js';
import { saveGame, saveSeen } from '../services/GameStorage.js';
import { sfx, startMusic, stopMusic, petSound } from '../services/sound.js';
import { haptic } from '../services/haptics.js';
import { levelInfo } from '../data/levels.js';
import { COLORS } from '../theme.js';
import { t } from '../i18n/index.js';

// Each player has this many seconds to tap the dice. If time runs out the
// turn is lost: the token stays where it is and the next player goes.
export const TURN_SECONDS = 15;

function PlayerChip({ p, pos, isCur, timer, side, shapes }) {
  return (
    <div className={`pchip ${side} ${isCur ? 'cur' : ''} ${p.status === 'finished' ? 'done' : ''}`} style={{ '--c': COLORS[p.color].hex }}>
      <span className="pchip-av">
        <Avatar id={p.avatar} color={p.color} size={38} shape={shapes} acc={p.acc} />
        {timer && (
          <svg className={`ring ${timer.warn ? 'warn' : ''}`} viewBox="0 0 40 40" aria-hidden="true">
            <circle className="bg" cx="20" cy="20" r="18" pathLength="100" />
            <circle className="fg" cx="20" cy="20" r="18" pathLength="100" strokeDasharray={`${(timer.left / TURN_SECONDS) * 100} 100`} />
          </svg>
        )}
        {p.shield && <span className="pchip-shield" title="Vaccine Shield">🛡️</span>}
      </span>
      <span className="pchip-text">
        <strong>{p.name}</strong>
        <small>{p.status === 'finished' ? `🏁 #${p.rank}` : t('sq', { n: pos })} · {t('pts', { n: p.points })}</small>
      </span>
    </div>
  );
}

function Tutorial({ onDone }) {
  const [i, setI] = useState(0);
  const steps = [
    { icon: '🎲', title: t('tut1_t'), body: t('tut1_b') },
    { icon: '❓', title: t('tut2_t'), body: t('tut2_b') },
    { icon: '🐍', title: t('tut3_t'), body: t('tut3_b') }
  ];
  const s = steps[i];
  const last = i === steps.length - 1;
  return (
    <Sheet>
      <div className="tut-art" key={i}>
        {i === 2 ? (<><Mascot kind="bad" size={76} /><Mascot kind="good" size={76} /></>) : <span className="tut-icon">{s.icon}</span>}
        {i === 0 && <span className="tut-hand">👆</span>}
      </div>
      <h2 key={`t${i}`}>{s.title}</h2>
      <p className="tut-body" key={`b${i}`}>{s.body}</p>
      <div className="tut-dots">{steps.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
      <button className="btn primary big" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? t('tut_go') : t('tut_next')}</button>
    </Sheet>
  );
}

export default function GameBoard({ initial, onGameOver, onExit, prefs, setPrefs, cards, onCard }) {
  const [g, setG] = useState(initial);
  const gRef = useRef(initial);
  const [shown, setShown] = useState(() => Object.fromEntries(initial.players.map((p) => [p.id, p.position])));
  const [diceVal, setDiceVal] = useState(initial.lastMove?.dice || 1);
  const [rolling, setRolling] = useState(false);
  const [moving, setMoving] = useState(false);
  const [eventVisible, setEventVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState(null);
  const [pop, setPop] = useState(null);
  const [fx, setFx] = useState(null);
  const [activeJump, setActiveJump] = useState(null);
  const [camera, setCamera] = useState(null);
  const [trail, setTrail] = useState([]);
  const [sliding, setSliding] = useState(null);
  const [tutorial, setTutorial] = useState(!prefs.tutorialDone);
  const [intro, setIntro] = useState(!(prefs.levelIntros || []).includes(initial.settings.level || 1));
  const [shownBoss, setShownBoss] = useState(initial.boss ? initial.boss.pos : null);
  const [powerOpen, setPowerOpen] = useState(false);
  const motion = !prefs.reduceMotion;

  // Board sizing: fill the free space between the top bar and the bottom dock.
  const fitRef = useRef(null);
  const [ch, setCh] = useState(10);
  const chRef = useRef(10);
  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return undefined;
    const update = () => {
      const v = fitCellHeight(el.clientWidth, el.clientHeight);
      chRef.current = v;
      setCh(v);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pausedRef = useRef(false);
  const aliveRef = useRef(true);
  const busyRef = useRef(false);
  const overRef = useRef(false);
  const toastTimer = useRef(null);
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => { pausedRef.current = paused || tutorial || intro || powerOpen; }, [paused, tutorial, intro, powerOpen]);
  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; clearTimeout(toastTimer.current); stopMusic(); };
  }, []);

  const L = levelInfo(g.settings.level);

  // Soft music while playing; it stops when paused or turned off.
  useEffect(() => {
    if (prefs.music && !paused) startMusic(L.n);
    else stopMusic();
  }, [prefs.music, paused, L.n]);

  const showToast = useCallback((text, tone = 'info', ms = 1800) => {
    clearTimeout(toastTimer.current);
    setToast({ text, tone, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  // Auto-pause when the app goes to the background (incoming call, home button).
  useEffect(() => {
    const onVis = () => { if (document.hidden) setPaused(true); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onVis);
    };
  }, []);

  const commit = useCallback((next) => {
    gRef.current = next;
    setG(next);
    saveGame(next);
    saveSeen(next.usedQ);
  }, []);

  const wait = useCallback(async (ms) => {
    await new Promise((r) => setTimeout(r, ms));
    while (pausedRef.current && aliveRef.current) await new Promise((r) => setTimeout(r, 150));
  }, []);

  const focus = useCallback((pos, color, kind) => {
    const p = typeof pos === 'number' ? cellCenter(pos, chRef.current) : pos;
    // The board stays still and fully visible; only a short trail follows the running token.
    if (!motionRef.current) return;
    if (color) setTrail((tr) => [...tr.slice(-5), { x: p.x, y: p.y, c: color, kind, k: `${Date.now()}${Math.random()}` }]);
  }, []);

  const doRoll = useCallback(async () => {
    const cur = gRef.current;
    if (busyRef.current || pausedRef.current || cur.phase !== 'AWAIT_ROLL' || cur.status !== 'in_progress') return;
    busyRef.current = true;
    const next = roll(cur); // result is committed immediately; the animation below only displays it
    if (next === cur) { busyRef.current = false; return; }
    commit(next);
    const m = next.lastMove;
    const mover = next.players.find((p) => p.id === m.playerId);
    const color = COLORS[mover.color].hex;
    setEventVisible(false);
    setRolling(true);
    sfx.dice();
    haptic.dice();
    await wait(1000);
    if (!aliveRef.current) return;
    setDiceVal(m.dice);
    setRolling(false);
    sfx.land();
    haptic.land();
    setPop({ n: m.dice, key: m.id });
    if (m.luckyDice) showToast(t('pw_lucky_toast', { a: m.luckyDice[0], b: m.luckyDice[1], n: m.dice }), 'info', 2000);
    else if (m.bonus) showToast(t('pw_plus_toast', { n: m.dice + m.bonus }), 'info', 1800);
    setMoving(true);
    await wait(850);
    if (!aliveRef.current) return;
    setPop(null);
    if (m.blocked) showToast(t('toast_exact'));
    if (m.path.length) focus(m.from || m.path[0]);
    for (const c of m.path) {
      if (!aliveRef.current) return;
      setShown((s) => ({ ...s, [m.playerId]: c }));
      focus(c, color, mover.trail);
      sfx.step();
      haptic.step();
      await wait(270);
    }
    const ev = next.pending?.kind;
    if (ev === 'shielded' || ev === 'bossBlocked') {
      setFx('shield');
      setActiveJump(m.landing);
      sfx.shield();
      haptic.correct();
      await wait(1000);
      setFx(null);
      setActiveJump(null);
    }
    if (m.jump) {
      await wait(350);
      if (!aliveRef.current) return;
      setActiveJump(m.landing);
      setFx(m.jump);
      if (m.jump === 'ladder') { sfx.ladder(); haptic.ladder(); } else { sfx.snake(); haptic.snake(); }
      setSliding(m.jump === 'ladder' ? 'climbing' : 'swallowed');
      await wait(550);
      const full = m.jump === 'snake' ? snakeSlidePoints(m.landing, m.snakeTo ?? m.to, chRef.current) : null;
      const pts = m.jump === 'snake'
        ? (m.half ? full.slice(0, Math.ceil(full.length / 2)) : full)
        : ladderClimbPoints(m.landing, m.to, m.jump === 'boss' ? 12 : 10, chRef.current);
      for (const pt of pts) {
        if (!aliveRef.current) return;
        setShown((s) => ({ ...s, [m.playerId]: pt }));
        focus(pt);
        await wait(m.jump === 'snake' ? 60 : 85);
      }
      await wait(250);
      setFx(null);
      setActiveJump(null);
      setSliding(null);
    }
    if (!aliveRef.current) return;
    setShown((s) => ({ ...s, [m.playerId]: m.to }));
    await wait(260);
    if (next.boss) setShownBoss(next.boss.pos);
    setCamera(null);
    setTimeout(() => aliveRef.current && setTrail([]), 500);
    setMoving(false);
    setEventVisible(true);
    busyRef.current = false;
  }, [commit, wait, showToast, focus]);

  const ack = useCallback(() => {
    const before = gRef.current;
    const n = ackEvent(before);
    if (n === before) return;
    const reward = before.pending?.kind === 'quiz' && before.pending.answered?.reward === 'extra';
    commit(n);
    setEventVisible(true);
    if (reward && n.status === 'in_progress') showToast(t('toast_extra', { name: n.players[n.turn].name }), 'info', 1800);
  }, [commit, showToast]);

  const answer = useCallback((i) => {
    const n = answerQuiz(gRef.current, i);
    if (n === gRef.current) return;
    commit(n);
    if (n.pending.answered.correct) { sfx.correct(); setTimeout(sfx.coin, 250); haptic.correct(); } else { sfx.wrong(); haptic.warn(); }
  }, [commit]);

  const choose = useCallback((kind) => {
    const n = chooseReward(gRef.current, kind);
    if (n === gRef.current) return;
    commit(n);
    if (kind === 'shield') sfx.shield(); else sfx.coin();
    haptic.correct();
  }, [commit]);

  // Buddy power (player 1 only). Effects are saved immediately like every other move.
  const power = useCallback((pw) => {
    const before = gRef.current;
    const n = usePower(before, pw);
    if (n === before) return;
    commit(n);
    const me = n.players[n.turn];
    if (me.pet && PET_BY_ID[me.pet]) petSound(PET_BY_ID[me.pet].sound);
    haptic.correct();
    setPowerOpen(false);
    if (pw === 'roar') showToast(n.boss ? t('pw_roar_toast', { n: n.boss.pos }) : t('pw_roar_shield'), 'info', 2200);
    else if (ROLL_POWERS.includes(pw)) showToast(t('pw_ready', { icon: POWER_ICON[pw], power: t(`pw_${pw}`) }), 'info', 1800);
  }, [commit, showToast]);

  // Computer player automation.
  useEffect(() => {
    if (paused || tutorial || intro || moving || rolling || g.status !== 'in_progress') return undefined;
    const cur = g.players[g.turn];
    if (!cur.isBot) return undefined;
    let tm;
    if (g.phase === 'AWAIT_ROLL') tm = setTimeout(doRoll, 1100);
    else if (g.phase === 'AWAIT_ACK' && eventVisible) {
      if (g.pending.kind === 'quiz' && !g.pending.answered) tm = setTimeout(() => answer(botChoice(gRef.current)), 2500);
      else if (g.pending.kind === 'quiz' && g.pending.answered.reward === 'choose') tm = setTimeout(() => choose(botReward(gRef.current)), 1500);
      else tm = setTimeout(ack, 2800);
    }
    return () => clearTimeout(tm);
  }, [g, paused, tutorial, intro, moving, rolling, eventVisible, doRoll, ack, answer, choose]);

  // Level 4: the boss jumps after every round. Show the new square once the board is still.
  useEffect(() => {
    if (!g.boss || moving || rolling || g.boss.pos === shownBoss) return;
    setShownBoss(g.boss.pos);
    showToast(t('boss_moved', { n: g.boss.pos }), 'bad', 1800);
  }, [g.boss, moving, rolling, shownBoss, showToast]);

  useEffect(() => {
    if (!eventVisible || moving || rolling || !g.pending) return;
    if (g.pending.kind === 'finish') { sfx.win(); haptic.ladder(); }
  }, [g.pending, eventVisible, moving, rolling]);

  // Game finished -> hand over to results (once).
  useEffect(() => {
    if (g.status === 'completed' && !moving && !rolling && !g.pending && !overRef.current) {
      overRef.current = true;
      onGameOver(g);
    }
  }, [g, moving, rolling, onGameOver]);

  const quizCells = useMemo(() => quizCellsFor(g.settings), [g.settings]);
  const busy = moving || rolling;
  const turnPlayer = busy && g.lastMove ? g.players.find((p) => p.id === g.lastMove.playerId) : g.players[g.turn];
  const cur = g.players[g.turn];
  const humanTurn = !cur.isBot;
  const canRoll = !busy && !paused && !tutorial && !intro && !powerOpen && g.phase === 'AWAIT_ROLL' && humanTurn && g.status === 'in_progress';
  const showEvent = g.phase === 'AWAIT_ACK' && eventVisible && !busy && g.pending;
  const limit = QUESTION_LIMITS[g.settings.questionFrequency];

  // Collect AMR cards when a snake/ladder lesson is shown. isNew is fixed per event.
  const newCardRef = useRef({});
  let isNewCard = false;
  if (showEvent && ['snake', 'ladder', 'shielded'].includes(g.pending.kind)) {
    const pid = g.pending.id;
    const cardId = g.pending.lesson;
    if (!(pid in newCardRef.current)) newCardRef.current[pid] = { cardId, isNew: !cards.includes(cardId) };
    isNewCard = newCardRef.current[pid].isNew;
  }
  useEffect(() => {
    Object.values(newCardRef.current).forEach((v) => { if (v.isNew && !v.saved) { v.saved = true; onCard(v.cardId); } });
  });

  // ---- 15-second turn timer ----
  const turnKey = `${g.moveNo}-${g.turn}`;
  const turnKeyRef = useRef(turnKey);
  turnKeyRef.current = turnKey;
  const [timer, setTimer] = useState({ key: turnKey, left: TURN_SECONDS });
  const timeLeft = timer.key === turnKey ? timer.left : TURN_SECONDS;

  useEffect(() => {
    if (!canRoll) return undefined;
    const tm = setInterval(() => {
      setTimer((prev) => {
        const k = turnKeyRef.current;
        const left = prev.key === k ? prev.left : TURN_SECONDS;
        return { key: k, left: Math.max(0, left - 1) };
      });
    }, 1000);
    return () => clearInterval(tm);
  }, [canRoll, turnKey]);

  useEffect(() => {
    if (!canRoll || timer.key !== turnKey || timer.left !== 0) return;
    const missed = gRef.current.players[gRef.current.turn];
    const n = skipTurn(gRef.current);
    if (n === gRef.current) return;
    commit(n);
    sfx.wrong();
    haptic.warn();
    showToast(t('toast_timeout', { name: missed.name }), 'bad', 2200);
  }, [timer, turnKey, canRoll, commit, showToast]);

  useEffect(() => {
    if (canRoll && timeLeft > 0 && timeLeft <= 5) { sfx.tick(); haptic.tap(); }
  }, [timeLeft, canRoll]);

  // Shake the phone to roll (optional).
  const rollRef = useRef(doRoll);
  rollRef.current = doRoll;
  const canRollRef = useRef(canRoll);
  canRollRef.current = canRoll;
  useEffect(() => {
    if (!prefs.shakeToRoll) return undefined;
    let last = 0;
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const mag = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      const now = Date.now();
      if (mag > 24 && now - last > 1500 && canRollRef.current) {
        last = now;
        rollRef.current();
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [prefs.shakeToRoll]);

  const timerOn = humanTurn && g.phase === 'AWAIT_ROLL' && !busy && g.status === 'in_progress' && !tutorial && !intro;
  const warn = timeLeft <= 5;

  let status = t('st_turn', { name: turnPlayer.name });
  if (rolling) status = t('st_rolling', { name: turnPlayer.name });
  else if (busy) status = t('st_rolled', { name: turnPlayer.name, n: g.lastMove?.dice });
  else if (turnPlayer.isBot) status = t('st_cpu');
  else if (g.phase === 'AWAIT_ROLL') status = t('st_tap', { name: turnPlayer.name });

  // Players sit on both sides of the dice: P1, P3 on the left; P2, P4 on the right.
  const left = g.players.filter((_, i) => i % 2 === 0);
  const right = g.players.filter((_, i) => i % 2 === 1);
  const chip = (p, side) => {
    const pos = shown[p.id] ?? p.position;
    const isCur = p.id === turnPlayer.id;
    return (
      <PlayerChip
        key={p.id}
        p={p}
        side={side}
        shapes={prefs.shapes}
        pos={typeof pos === 'number' ? pos : p.position}
        isCur={isCur}
        timer={isCur && timerOn && p.id === cur.id ? { left: timeLeft, warn } : null}
      />
    );
  };

  const toggle = (k) => setPrefs({ ...prefs, [k]: !prefs[k] });
  const owner = g.players.find((p) => p.pet && !p.isBot);
  const ownerTurn = owner && cur.id === owner.id;
  const rollPowers = owner ? owner.powers.filter((pw) => ROLL_POWERS.includes(pw)) : [];
  const anyRollPower = ownerTurn && !busy && rollPowers.some((pw) => canUsePower(g, pw));
  const quizPowers = ownerTurn && showEvent && g.pending.kind === 'quiz' ? owner.powers.filter((pw) => QUIZ_POWERS.includes(pw) && canUsePower(g, pw)) : [];
  const evProps = { player: cur, canContinue: humanTurn, onContinue: ack, readAloud: prefs.readAloud && humanTurn, isNewCard };

  return (
    <div className="screen board-screen">
      <header className={`game-bar ${owner ? 'has-pet' : ''}`}>
        <button className="round-btn" onClick={() => setPaused(true)} aria-label="Pause">⏸</button>
        <div className="level-pill" style={{ '--a': L.frame[0], '--b': L.frame[1] }}>
          <span>{L.icon}</span>
          <strong>{t('level_n', { n: L.n })}</strong>
          <small>{t(`lv${L.n}_name`)} · ❓ {g.asked}/{limit}</small>
        </div>
        {owner && (
          <button className={`round-btn pet-btn ${anyRollPower ? 'ready' : ''}`} onClick={() => setPowerOpen(true)} aria-label={t('pw_sheet_title', { name: t(`pet_${owner.pet}`) })}>
            <PetImg id={owner.pet} stage={owner.petStage || 0} size={34} />
            {owner.powers.length > 0 && <i className="pet-btn-n">{owner.powers.length}</i>}
          </button>
        )}
        <button className="round-btn" onClick={() => toggle('sound')} aria-label="Sound">{prefs.sound ? '🔊' : '🔇'}</button>
      </header>

      <div className={`board-wrap ${fx ? `fx-${fx}` : ''}`}>
        <div className="board-fit" ref={fitRef}>
          <BoardSvg
            players={g.players}
            shown={shown}
            currentId={turnPlayer.id}
            quizCells={quizCells}
            activeJump={activeJump}
            ch={ch}
            frame={L.frame}
            theme={prefs.boardTheme}
            shapes={prefs.shapes}
            camera={camera}
            trail={motion ? trail : []}
            startLabel={t('start')}
            sliding={sliding}
            level={L.n}
            boss={shownBoss}
            worldLabel={`${L.world} ${t(`w${L.n}`)}`}
          />
        </div>
        {pop && (
          <div className="roll-pop" key={pop.key} style={{ '--c': COLORS[turnPlayer.color].hex }}>
            <span className="roll-pop-n">{pop.n}</span>
            <span className="roll-pop-t">{t('roll_pop', { name: turnPlayer.name })}</span>
          </div>
        )}
        {fx === 'snake' && <div className="fx-text bad">{t('fx_snake')}</div>}
        {fx === 'ladder' && <div className="fx-text good">{t('fx_ladder')}</div>}
        {fx === 'shield' && <div className="fx-text shield">{t('fx_shield')}</div>}
        {fx === 'boss' && <div className="fx-text bad">{t('fx_boss')}</div>}
        {toast && <div className={`toast ${toast.tone}`} key={toast.key}>{toast.text}</div>}
      </div>

      <section className="dock">
        <p className="dock-status" key={status} style={{ '--c': COLORS[turnPlayer.color].hex }}>
          <span className="dot" />{status}
        </p>
        <div className="dock-row">
          <div className="side left">{left.map((p) => chip(p, 'left'))}</div>

          <button
            className={`dice-btn ${canRoll ? 'ready' : ''} ${warn && canRoll ? 'warn' : ''}`}
            disabled={!canRoll}
            onClick={() => { haptic.tap(); doRoll(); }}
            aria-label={canRoll ? t('dice_tap', { s: timeLeft }) : 'Dice'}
            style={{ '--c': COLORS[turnPlayer.color].hex }}
          >
            {timerOn && (
              <svg className="dice-ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle className="bg" cx="50" cy="50" r="46" pathLength="100" />
                <circle className="fg" cx="50" cy="50" r="46" pathLength="100" strokeDasharray={`${(timeLeft / TURN_SECONDS) * 100} 100`} />
              </svg>
            )}
            <Dice value={diceVal} rolling={rolling} size={54} skin={prefs.diceSkin} />
            <span className="dice-label">
              {canRoll ? t('dice_tap', { s: timeLeft }) : rolling ? t('dice_rolling') : busy ? t('dice_moving') : turnPlayer.isBot ? t('dice_cpu') : paused ? t('dice_paused') : t('dice_wait')}
            </span>
          </button>

          <div className="side right">{right.map((p) => chip(p, 'right'))}</div>
        </div>
      </section>

      {showEvent && g.pending.kind === 'quiz' && (
        <QuizScreen game={g} player={cur} canAnswer={humanTurn} onAnswer={answer} onChoose={choose} onContinue={ack} readAloud={prefs.readAloud && humanTurn} powers={quizPowers} onPower={power} />
      )}
      {showEvent && g.pending.kind === 'snake' && <SnakeAlert pend={g.pending} {...evProps} />}
      {showEvent && g.pending.kind === 'ladder' && <LadderReward pend={g.pending} {...evProps} />}
      {showEvent && g.pending.kind === 'shielded' && <ShieldSaved pend={g.pending} {...evProps} />}
      {showEvent && g.pending.kind === 'finish' && <FinishModal pend={g.pending} {...evProps} buddy={g.players[0]} />}
      {showEvent && g.pending.kind === 'boss' && <BossBite pend={g.pending} {...evProps} />}
      {showEvent && g.pending.kind === 'bossBlocked' && <BossBlocked pend={g.pending} {...evProps} />}

      {!tutorial && intro && !paused && (
        <LevelIntro level={L} onGo={() => { setIntro(false); setPrefs({ ...prefs, levelIntros: [...new Set([...(prefs.levelIntros || []), L.n])] }); }} />
      )}

      {tutorial && !paused && (
        <Tutorial onDone={() => { setTutorial(false); setPrefs({ ...prefs, tutorialDone: true }); }} />
      )}

      {powerOpen && owner && (
        <Sheet>
          <div className="hatch-art"><PetImg id={owner.pet} stage={owner.petStage || 0} size={110} /></div>
          <h2>{t('pw_sheet_title', { name: t(`pet_${owner.pet}`) })}</h2>
          <div className="power-list">
            {PET_BY_ID[owner.pet].powers.map((pw, i) => {
              const left = owner.powers.includes(pw);
              const quiz = QUIZ_POWERS.includes(pw);
              const ok = ownerTurn && !busy && canUsePower(g, pw);
              return (
                <div key={`${pw}${i}`} className="power-row">
                  <span className="power-icon">{POWER_ICON[pw]}</span>
                  <span><strong>{t(`pw_${pw}`)}</strong><small>{t(`pw_${pw}_x`)}</small></span>
                  {!left ? <em className="power-state">{t('pw_used')}</em>
                    : quiz ? <em className="power-state">{t('pw_quiz_only')}</em>
                    : owner.armed?.[pw] ? <em className="power-state">✔</em>
                    : <button className="btn primary small-btn" disabled={!ok} onClick={() => power(pw)}>{ok ? t('pw_use') : t('pw_not_now')}</button>}
                </div>
              );
            })}
          </div>
          <button className="btn ghost-btn big" onClick={() => setPowerOpen(false)}>{t('close')}</button>
        </Sheet>
      )}

      {paused && (
        <Sheet>
          <div className="event-emoji">⏸️</div>
          <h2>{t('paused_title')}</h2>
          <p>{t('paused_text')}</p>
          <button className="btn primary big" onClick={() => setPaused(false)}>{t('resume')}</button>
          <div className="two-btn">
            <button className="btn ghost-btn" onClick={() => toggle('sound')}>{prefs.sound ? t('sound_on') : t('sound_off')}</button>
            <button className="btn ghost-btn" onClick={() => toggle('music')}>{prefs.music ? t('music_on') : t('music_off')}</button>
          </div>
          <button className="btn ghost-btn big" onClick={onExit}>{t('save_exit')}</button>
        </Sheet>
      )}
    </div>
  );
}
