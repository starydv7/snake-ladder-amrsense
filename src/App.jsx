import { useCallback, useEffect, useRef, useState } from 'react';
import GameHome from './screens/GameHome.jsx';
import GameMode from './screens/GameMode.jsx';
import PlayerCount from './screens/PlayerCount.jsx';
import PlayerSetup from './screens/PlayerSetup.jsx';
import GameSettings from './screens/GameSettings.jsx';
import GameBoard from './screens/GameBoard.jsx';
import GameResults from './screens/GameResults.jsx';
import { LanguageScreen, AppSettings, CardsScreen, DailySheet, LevelMap, todayKey } from './screens/AppScreens.jsx';
import { createGame, buildResults, DEFAULT_SETTINGS } from './engine/GameEngine.js';
import {
  loadGame, saveGame, clearGame, addResult, loadSeen, loadProgress, saveProgress,
  loadPrefs, savePrefs, loadCards, saveCards, loadDaily, saveDaily, loadCamp, saveCamp, loadInventory, saveInventory
} from './services/GameStorage.js';
import { sanitizeInventory, emptyInventory, rewardGame, rewardDaily, consumeBoost, ownerExtras } from './engine/economy.js';
import { BuddyScreen, TreasureScreen, HomeTiles, RewardsCard, WinParty, FlowerRain, PetCompanion, ProfileButton, BuddyComfort } from './screens/BuddyScreens.jsx';
import { petStage } from './data/pets.js';
import { setSoundEnabled, setMusicEnabled } from './services/sound.js';
import { setHapticsEnabled } from './services/haptics.js';
import { stopSpeaking } from './services/speech.js';
import { emptyPlayers } from './theme.js';
import { normalizeAvatar } from './art/avatars.js';
import { applyLevel, MAX_LEVEL, starsFor, PASS_STARS } from './data/levels.js';
import { REWARDS } from './data/rewards.js';
import { CARD_IDS, normalizeCard, boardFor } from './data/board.js';
import { setLang, t, DICTS } from './i18n/index.js';
import { embedded, hostConfig, exitToApp, post as postToApp } from './services/host.js';

// Inside the AMRsense app the app may pass the user's name; player 1 starts with it (still editable).
const hostName = typeof hostConfig.playerName === 'string' ? hostConfig.playerName.trim().slice(0, 15) : '';
const setupPlayers = () => {
  const list = emptyPlayers();
  if (hostName) list[0].name = hostName;
  return list;
};

// App-level preferences. Language starts empty so the user picks it on first launch.
const DEFAULT_PREFS = {
  language: null, sound: true, music: true, haptics: true, readAloud: false, shakeToRoll: false,
  textSize: 'normal', shapes: false, reduceMotion: false, diceSkin: 'gold', boardTheme: 'classic', tutorialDone: false, goldDice: true, petFollow: true
};

// Builds the player list exactly from what the user chose. Nothing is assigned automatically
// except a default name ("Player 1" / "Team 1") when the name box is left empty.
function buildPlayers(players, count, bot, mode) {
  const nameKey = mode === 'camp' ? 'team_n' : 'player_n';
  const list = players.slice(0, count).map((p, i) => ({
    name: p.name.trim() || t(nameKey, { n: i + 1 }),
    avatar: p.avatar,
    color: p.color
  }));
  const seen = {};
  list.forEach((p) => {
    const k = p.name.toLowerCase();
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] > 1) p.name = `${p.name.slice(0, 12)} (${seen[k]})`;
  });
  if (count === 1) list.push({ name: t('computer'), avatar: bot.avatar, color: bot.color, isBot: true });
  return list;
}

// Saved games from older versions stored emoji avatars and had no shield fields.
function migrate(g) {
  if (!g) return g;
  g.players.forEach((p) => {
    p.avatar = normalizeAvatar(p.avatar);
    p.shield = !!p.shield;
    p.shieldsUsed = p.shieldsUsed || 0;
  });
  const pend = g.pending;
  if (pend && ['snake', 'ladder', 'shielded'].includes(pend.kind) && !pend.lesson) {
    const b = boardFor(g.settings.level || 1);
    pend.lesson = (pend.kind === 'ladder' ? b.ladders : b.snakes)[pend.from]?.lesson;
    if (!pend.lesson) { g.pending = null; g.phase = 'AWAIT_ROLL'; }
  }
  g.players.forEach((p) => { p.combo = p.combo || 0; p.combos = p.combos || 0; p.bossHits = p.bossHits || 0; });
  g.extraTurn = g.extraTurn || null;
  g.boss = g.boss || null;
  g.players.forEach((p) => { p.powers = Array.isArray(p.powers) ? p.powers : []; p.armed = p.armed || {}; p.powersUsed = p.powersUsed || 0; });
  return g;
}

const emptyBot = () => ({ avatar: null, color: null });

export default function App() {
  const [screen, setScreen] = useState('loading');
  const [prefs, setPrefsState] = useState(DEFAULT_PREFS);
  const [mode, setMode] = useState(null);
  const [count, setCount] = useState(null);
  const [players, setPlayers] = useState(emptyPlayers);
  const [bot, setBot] = useState(emptyBot);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [game, setGame] = useState(null);
  const [saved, setSaved] = useState(null);
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState({ maxLevel: 1, completed: 0, stars: {} });
  const [lastStars, setLastStars] = useState(1);
  const [newRewards, setNewRewards] = useState([]);
  const [cards, setCards] = useState([]);
  const [daily, setDaily] = useState({ last: null, streak: 0, best: 0 });
  const [dailyOpen, setDailyOpen] = useState(false);
  const [camp, setCamp] = useState({ games: 0, teams: {} });
  const [notice, setNotice] = useState(null);
  const [langReturn, setLangReturn] = useState('home');
  const [treasureReturn, setTreasureReturn] = useState('home');
  const [inv, setInv] = useState(emptyInventory);
  const invRef = useRef(inv);
  const [gameRewards, setGameRewards] = useState(null);

  // One place that changes the inventory: memory, ref (for callbacks) and storage together.
  const commitInv = useCallback((next) => {
    if (!next || next === invRef.current) return;
    invRef.current = next;
    setInv(next);
    saveInventory(next);
  }, []);

  setLang(prefs.language || 'en');

  useEffect(() => {
    Promise.all([loadGame(), loadProgress(), loadPrefs(), loadCards(), loadDaily(), loadCamp(), loadInventory().catch(() => null)]).then(([g, prog, p, c, d, cp, iv]) => {
      const cleanInv = sanitizeInventory(iv);
      invRef.current = cleanInv;
      setInv(cleanInv);
      if (g && g.status === 'in_progress') setSaved(migrate(g));
      setProgress(prog);
      const merged = { ...DEFAULT_PREFS, ...(p || {}) };
      // Inside the AMRsense app the game follows the app's language.
      if (hostConfig.language && DICTS[hostConfig.language]) merged.language = hostConfig.language;
      // Earlier test builds saved the white dice; the gold dice is now the default.
      if (!p?.goldDice) { merged.diceSkin = 'gold'; merged.goldDice = true; }
      setPrefsState(merged);
      setCards([...new Set(c.map(normalizeCard).filter(Boolean))]);
      setDaily(d);
      setCamp(cp);
      setScreen(merged.language ? 'home' : 'language');
    });
  }, []);

  // Apply preferences to the services and the page.
  useEffect(() => {
    setSoundEnabled(prefs.sound);
    setMusicEnabled(prefs.music);
    setHapticsEnabled(prefs.haptics);
    if (!prefs.readAloud) stopSpeaking();
    document.documentElement.dataset.text = prefs.textSize;
    document.documentElement.dataset.motion = prefs.reduceMotion ? 'reduce' : 'full';
  }, [prefs]);

  const setPrefs = useCallback((p) => {
    const { updatedAt, ...clean } = p; // eslint-disable-line no-unused-vars
    setPrefsState(clean);
    savePrefs(clean);
  }, []);

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(null), 2600);
  };

  // Every new game starts with nothing chosen.
  const startSetup = () => {
    setMode(null);
    setCount(null);
    setPlayers(setupPlayers());
    setBot(emptyBot());
    setSettings({ ...DEFAULT_SETTINGS, level: progress.maxLevel });
    setScreen('levels');
  };

  // Level map: the player picks a world, then sets up the game.
  const pickLevel = (level) => {
    setSettings((s) => ({ ...s, level }));
    setScreen('mode');
  };

  const selectMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setCount(m === 'single' ? 1 : null); // "Play vs Computer" means one player + computer
    setSettings((s) => ({ ...s, questionFrequency: m === 'challenge' ? 'learning' : DEFAULT_SETTINGS.questionFrequency }));
  };

  const afterMode = () => setScreen(mode === 'single' ? 'setup' : 'count');

  const launch = useCallback(async (gameMode, gameSettings, input) => {
    // Player 1 (the phone owner) brings their accessory, trail, dance, buddy powers and an armed boost.
    // Classroom / camp games are team games, so nobody brings extras there.
    const list = input.map((p) => ({ ...p }));
    if (gameMode !== 'camp' && list[0] && !list[0].isBot) {
      Object.assign(list[0], ownerExtras(invRef.current));
      const b = consumeBoost(invRef.current);
      if (b.used) { list[0].boostShield = true; commitInv(b.inv); }
    }
    const seen = await loadSeen();
    const g = createGame({ mode: gameMode, settings: applyLevel(gameSettings), players: list, seen });
    await saveGame(g);
    setSaved(null);
    setNewRewards([]);
    setGameRewards(null);
    setGame(g);
    setScreen('board');
  }, [commitInv]);

  const startGame = () => launch(mode, settings, buildPlayers(players, count, bot, mode));

  // One tap: ready-made players and the highest unlocked level.
  const quickPlay = (kind) => {
    const list = kind === 'bot'
      ? [{ name: hostName || t('player_n', { n: 1 }), avatar: 'child', color: 'orange' }, { name: t('computer'), avatar: 'robot', color: 'teal', isBot: true }]
      : [{ name: hostName || t('player_n', { n: 1 }), avatar: 'girl', color: 'red' }, { name: t('player_n', { n: 2 }), avatar: 'boy', color: 'blue' }];
    launch(kind === 'bot' ? 'single' : 'local', { ...DEFAULT_SETTINGS, level: progress.maxLevel }, list);
  };

  const finishGame = useCallback(async (g) => {
    const r = buildResults(g);
    // Inside the AMRsense app: send the logged-in player's points and win to the app,
    // which saves them (SQLite) and syncs them to the server. Player 1 is the logged-in user.
    // Classroom / camp games are team games on the facilitator's phone, so they are not sent.
    const me = r.find((x) => x.id === 'p1' && !x.isBot);
    if (embedded && me && g.mode !== 'camp') {
      postToApp('gameResult', { clientGameId: g.id, points: Math.max(0, Math.round(me.points || 0)), won: me.rank === 1 });
    }
    setResults(r);
    setGame(g);
    await clearGame();
    const level = g.settings.level || 1;
    // Stars come from the human players' AMR answers. 2 stars pass the level:
    // that unlocks the next level and, the first time, the level's rewards.
    const stars = starsFor(r);
    const passed = stars >= PASS_STARS;
    setLastStars(stars);
    // Coins, boxes and buddy growth for player 1 (rewarded once per game id).
    try {
      const before = invRef.current;
      const rw = rewardGame(before, { gameId: g.id, mode: g.mode, level, stars, passed, me: r.find((x) => x.id === 'p1') || null, today: todayKey() });
      const pet = before.activePet;
      setGameRewards({ ...rw.summary, pet, petStage: pet && before.pets[pet] ? petStage(before.pets[pet].xp) : 0 });
      commitInv(rw.inv);
    } catch (err) {
      console.warn('rewards failed', err);
      setGameRewards(null);
    }
    setProgress((p) => {
      const rewards = [];
      if (passed) for (let l = p.completed + 1; l <= level; l++) rewards.push(...(REWARDS[l] || []));
      setNewRewards(rewards);
      const v = {
        stars: { ...p.stars, [level]: Math.max(p.stars?.[level] || 0, stars) },
        maxLevel: passed ? Math.max(p.maxLevel, Math.min(MAX_LEVEL, level + 1)) : p.maxLevel,
        completed: passed ? Math.max(p.completed, level) : p.completed
      };
      saveProgress(v);
      return v;
    });
    if (g.mode === 'camp') {
      setCamp((c) => {
        const teams = { ...c.teams };
        r.forEach((x) => {
          const cur = teams[x.name] || { wins: 0, points: 0 };
          teams[x.name] = { ...cur, avatar: x.avatar, color: x.color, wins: cur.wins + (x.rank === 1 ? 1 : 0), points: cur.points + x.points };
        });
        const v = { games: c.games + 1, teams };
        saveCamp(v);
        return v;
      });
    }
    await addResult({ gameId: g.id, mode: g.mode, date: Date.now(), settings: g.settings, ranking: r });
    setScreen('results');
  }, [commitInv]);

  const exitToHome = () => {
    loadGame().then((g) => setSaved(g && g.status === 'in_progress' ? migrate(g) : null));
    setScreen('home');
  };

  const resume = () => { setGame(saved); setScreen('board'); };
  const discard = async () => { await clearGame(); setSaved(null); };

  // Replay or next level keeps the same players the user created.
  const playLevel = (level) => {
    const same = game.players.map((p) => ({ name: p.name, avatar: p.avatar, color: p.color, isBot: p.isBot }));
    setGameRewards(null);
    launch(game.mode, { ...game.settings, level }, same);
  };
  const replay = () => playLevel(game.settings.level || 1);
  const nextLevel = () => playLevel(Math.min(MAX_LEVEL, (game.settings.level || 1) + 1));

  const addCard = useCallback((id) => {
    setCards((c) => {
      if (c.includes(id)) return c;
      const v = [...c, id];
      saveCards(v);
      return v;
    });
  }, []);

  const resetCamp = () => {
    if (!window.confirm(t('camp_reset'))) return;
    const v = { games: 0, teams: {} };
    setCamp(v);
    saveCamp(v);
  };

  const pickLanguage = (l) => {
    setPrefs({ ...prefs, language: l });
    setScreen(langReturn);
  };

  // Android back button inside the AMRsense app: go one screen back; on Home, close the game.
  const backRef = useRef(null);
  backRef.current = () => {
    if (dailyOpen) { setDailyOpen(false); return; }
    const prev = {
      levels: 'home', mode: 'levels', count: 'mode', setup: mode === 'single' ? 'mode' : 'count', settings: 'setup',
      appsettings: 'home', cards: 'home', results: 'home', buddy: 'home', treasure: treasureReturn, language: prefs.language ? langReturn : null
    }[screen];
    if (screen === 'board') { exitToHome(); return; } // the game is already saved
    if (prev) { setScreen(prev); return; }
    exitToApp();
  };
  useEffect(() => {
    if (!embedded) return undefined;
    window.__amrBack = () => backRef.current();
    return () => { delete window.__amrBack; };
  }, []);

  let view = null;
  switch (screen) {
    case 'loading':
      view = <div className="screen center">…</div>;
      break;
    case 'language':
      view = <LanguageScreen value={prefs.language} onPick={pickLanguage} onBack={prefs.language ? () => setScreen(langReturn) : null} />;
      break;
    case 'home':
      view = (
        <>
          <GameHome
            saved={saved}
            onPlay={startSetup}
            onQuick={quickPlay}
            onResume={resume}
            onDiscard={discard}
            daily={daily}
            dailyDone={daily.last === todayKey()}
            onDaily={() => setDailyOpen(true)}
            cardsCount={cards.length}
            cardsTotal={CARD_IDS.length}
            onCards={() => setScreen('cards')}
            onSettings={() => setScreen('appsettings')}
            profile={<ProfileButton inv={inv} today={todayKey()} onClick={() => setScreen('buddy')} />}
            onExitApp={embedded ? exitToApp : null}
            tiles={<HomeTiles inv={inv} today={todayKey()} onBuddy={() => setScreen('buddy')} onTreasure={() => { setTreasureReturn('home'); setScreen('treasure'); }} />}
          />
          {dailyOpen && (
            <DailySheet
              daily={daily}
              readAloud={prefs.readAloud}
              onAnswered={(d) => {
                setDaily(d);
                saveDaily(d);
                const rw = rewardDaily(invRef.current, { date: d.last, correct: d.correct, streak: d.streak });
                commitInv(rw.inv);
                if (!rw.summary.already) {
                  const pet = rw.inv.activePet;
                  let msg = pet && rw.summary.fed ? t('daily_reward', { n: rw.summary.coins, name: t(`pet_${pet}`) }) : t('daily_reward_nopet', { n: rw.summary.coins });
                  if (rw.summary.streakBox) msg += ` · ${t('daily_box')}`;
                  showNotice(msg);
                }
              }}
              onClose={() => setDailyOpen(false)}
            />
          )}
        </>
      );
      break;
    case 'appsettings':
      view = (
        <AppSettings
          prefs={prefs}
          setPrefs={setPrefs}
          completed={progress.completed}
          ownedDice={inv.owned.dice}
          onLanguage={() => { setLangReturn('appsettings'); setScreen('language'); }}
          onBack={() => setScreen('home')}
        />
      );
      break;
    case 'cards':
      view = <CardsScreen collected={cards} onBack={() => setScreen('home')} />;
      break;
    case 'buddy':
      view = (
        <>
          <BuddyScreen inv={inv} today={todayKey()} onInv={commitInv} onBack={() => setScreen('home')} dailyDone={daily.last === todayKey()} onDaily={() => { setScreen('home'); setDailyOpen(true); }} reduceMotion={prefs.reduceMotion} />
        </>
      );
      break;
    case 'treasure':
      view = <TreasureScreen inv={inv} onInv={commitInv} prefs={prefs} setPrefs={setPrefs} reduceMotion={prefs.reduceMotion} onBack={() => setScreen(treasureReturn)} />;
      break;
    case 'levels':
      view = <LevelMap progress={progress} onPick={pickLevel} onBack={() => setScreen('home')} />;
      break;
    case 'mode':
      view = <GameMode value={mode} onSelect={selectMode} onBack={() => setScreen('levels')} onNext={afterMode} />;
      break;
    case 'count':
      view = <PlayerCount mode={mode} count={count} onSelect={setCount} onBack={() => setScreen('mode')} onNext={() => setScreen('setup')} />;
      break;
    case 'setup':
      view = (
        <PlayerSetup
          players={players}
          count={count}
          bot={bot}
          mode={mode}
          completed={progress.completed}
          onChange={setPlayers}
          onBotChange={setBot}
          onBack={() => setScreen(mode === 'single' ? 'mode' : 'count')}
          onNext={() => setScreen('settings')}
        />
      );
      break;
    case 'settings':
      view = <GameSettings settings={settings} unlocked={progress.maxLevel} hasBot={count === 1} onChange={setSettings} onBack={() => setScreen('setup')} onStart={startGame} />;
      break;
    case 'board':
      view = (
        <GameBoard
          key={game.id}
          initial={game}
          onGameOver={finishGame}
          onExit={exitToHome}
          prefs={prefs}
          setPrefs={setPrefs}
          cards={cards}
          onCard={addCard}
        />
      );
      break;
    case 'results':
      view = (
        <GameResults
          results={results}
          level={game.settings.level || 1}
          mode={game.mode}
          stars={lastStars}
          nextOpen={progress.maxLevel > (game.settings.level || 1)}
          newRewards={newRewards}
          camp={camp}
          onResetCamp={resetCamp}
          onReplay={replay}
          onNextLevel={nextLevel}
          onHome={() => { setSaved(null); setScreen('home'); }}
          onNotice={showNotice}
          extra={(
            <>
              {/* Player 1 won with a buddy: the party continues on the results screen. */}
              {results[0]?.id === 'p1' && !results[0]?.isBot && game.players[0]?.pet && (
                <>
                  <FlowerRain count={30} />
                  <section className="card party-card">
                    <WinParty
                      pet={game.players[0].pet}
                      stage={game.players[0].petStage || 0}
                      avatar={game.players[0].avatar}
                      color={game.players[0].color}
                      acc={game.players[0].acc}
                      sound={false}
                    />
                  </section>
                </>
              )}
              {/* Someone else won: player 1's buddy cheers them up. */}
              {results[0] && results[0].id !== 'p1' && game.players[0] && !game.players[0].isBot && game.players[0].pet && (
                <section className="card party-card">
                  <BuddyComfort
                    pet={game.players[0].pet}
                    stage={game.players[0].petStage || 0}
                    line={t('comfort_res', { winner: results[0].name, name: game.players[0].name })}
                  />
                </section>
              )}
              <RewardsCard summary={gameRewards} onOpenBox={() => { setTreasureReturn('results'); setScreen('treasure'); }} />
            </>
          )}
        />
      );
      break;
    default:
      view = null;
  }

  return (
    <>
      {view}
      {/* The buddy pops up next to every tap (not on its own profile screen, where it is already big). */}
      {inv.activePet && prefs.petFollow && !prefs.reduceMotion && screen !== 'buddy' && (
        <PetCompanion inv={inv} today={todayKey()} />
      )}
      {notice && <div className="app-notice">{notice}</div>}
    </>
  );
}
