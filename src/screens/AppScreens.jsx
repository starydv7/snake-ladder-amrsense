import { useEffect, useMemo, useState } from 'react';
import { Screen, Sheet, Dice, Burst, Mascot } from '../components/Layout.jsx';
import { LANGS, t, getLang } from '../i18n/index.js';
import { SNAKE_LESSONS, LADDER_LESSONS, CARD_IDS, lessonText } from '../data/board.js';
import { LEVELS, PASS_STARS } from '../data/levels.js';
import { QUESTIONS } from '../data/questions.js';
import { getQuestion, shuffledOrder } from '../services/QuestionService.js';
import { speak, stopSpeaking, canSpeak } from '../services/speech.js';
import { DICE_SKINS, BOARD_THEMES, BOARD_PALETTES, isUnlocked, unlockLevel } from '../data/rewards.js';
import { sfx } from '../services/sound.js';
import { haptic } from '../services/haptics.js';

// ---------- Language (first launch and from Settings) ----------
export function LanguageScreen({ value, onPick, onBack }) {
  return (
    <Screen title={`${LANGS.map((l) => DICT_TITLE[l.id]).join(' · ')}`} subtitle={onBack ? t('lang_sub') : null} onBack={onBack}>
      <div className="cards">
        {LANGS.map((l, i) => (
          <button
            key={l.id}
            className={`card choice lang-choice ${value === l.id ? 'selected' : ''}`}
            style={{ animationDelay: `${i * 0.08}s` }}
            onClick={() => onPick(l.id)}
          >
            <span className="emoji lang-letter">{l.native.charAt(0)}</span>
            <span className="choice-body">
              <strong>{l.native}</strong>
              <small>{l.sample}</small>
            </span>
            <span className="tick">{value === l.id ? '✔' : ''}</span>
          </button>
        ))}
      </div>
    </Screen>
  );
}
const DICT_TITLE = { en: 'Language', hi: 'भाषा', kn: 'ಭಾಷೆ' };

// ---------- App settings ----------
function Toggle({ title, sub, on, onChange }) {
  return (
    <section className="card setting row">
      <div>
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </div>
      <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} aria-label={title}><span /></button>
    </section>
  );
}

export function AppSettings({ prefs, setPrefs, completed, ownedDice = [], onLanguage, onBack }) {
  const set = (k) => (v) => setPrefs({ ...prefs, [k]: v });
  const [voiceOk, setVoiceOk] = useState(true);
  const lang = getLang();
  useEffect(() => {
    let live = true;
    if (prefs.readAloud) canSpeak(lang).then((ok) => live && setVoiceOk(ok));
    return () => { live = false; };
  }, [prefs.readAloud, lang]);
  const langName = LANGS.find((l) => l.id === lang)?.native;

  return (
    <Screen title={t('as_title')} subtitle={t('as_sub')} onBack={onBack}>
      <section className="card setting row">
        <div><strong>{t('as_lang')}</strong><small>{langName}</small></div>
        <button className="btn ghost-btn small-btn" onClick={onLanguage}>🌐 {langName}</button>
      </section>

      <section className="card setting easy-card">
        <div className="easy-head"><span>👵</span><div><strong>{t('as_easy')}</strong><small>{t('as_easy_x')}</small></div></div>
        <button className="btn primary" onClick={() => setPrefs({ ...prefs, textSize: 'xl', readAloud: true, reduceMotion: false })}>{t('as_easy_btn')}</button>
      </section>

      <Toggle title={t('as_sound')} sub={t('as_sound_x')} on={prefs.sound} onChange={set('sound')} />
      <Toggle title={t('as_music')} sub={t('as_music_x')} on={prefs.music} onChange={set('music')} />
      <Toggle title={t('as_haptics')} sub={t('as_haptics_x')} on={prefs.haptics} onChange={(v) => { set('haptics')(v); if (v) setTimeout(haptic.correct, 50); }} />
      <Toggle title={t('as_read')} sub={t('as_read_x')} on={prefs.readAloud} onChange={(v) => { set('readAloud')(v); if (v) speak(t('as_read_x'), lang); else stopSpeaking(); }} />
      {prefs.readAloud && !voiceOk && <p className="warn-note">{t('as_read_missing', { lang: langName })}</p>}
      <Toggle title={t('as_shake')} sub={t('as_shake_x')} on={prefs.shakeToRoll} onChange={set('shakeToRoll')} />

      <section className="card setting">
        <div className="label">{t('as_text')}</div>
        <div className="seg">
          {[['normal', 'tx_normal', 'A'], ['large', 'tx_large', 'A+'], ['xl', 'tx_xl', 'A++']].map(([id, k, a]) => (
            <button key={id} className={`seg-btn ${prefs.textSize === id ? 'on' : ''}`} onClick={() => set('textSize')(id)}>
              <strong>{a}</strong><small>{t(k)}</small>
            </button>
          ))}
        </div>
      </section>
      <Toggle title={t('as_shapes')} sub={t('as_shapes_x')} on={prefs.shapes} onChange={set('shapes')} />
      <Toggle title={t('as_motion')} sub={t('as_motion_x')} on={prefs.reduceMotion} onChange={set('reduceMotion')} />
      <Toggle title={t('as_petfollow')} sub={t('as_petfollow_x')} on={prefs.petFollow !== false} onChange={set('petFollow')} />

      <section className="card setting">
        <div className="label">{t('as_style')} · {t('as_dice')}</div>
        <div className="style-row">
          {[...DICE_SKINS, ...ownedDice].map((id) => {
            const ok = ownedDice.includes(id) || isUnlocked('dice', id, completed);
            return (
              <button key={id} disabled={!ok} className={`style-btn ${prefs.diceSkin === id ? 'on' : ''}`} onClick={() => { set('diceSkin')(id); sfx.dice(); }}>
                <Dice value={5} size={36} skin={id} />
                <small>{ok ? t(`dice_${id}`) : `🔒 ${t('unlock_at', { n: unlockLevel('dice', id) })}`}</small>
              </button>
            );
          })}
        </div>
        <div className="label">{t('as_style')} · {t('as_board')}</div>
        <div className="style-row">
          {BOARD_THEMES.map((id) => {
            const ok = isUnlocked('board', id, completed);
            return (
              <button key={id} disabled={!ok} className={`style-btn ${prefs.boardTheme === id ? 'on' : ''}`} onClick={() => set('boardTheme')(id)}>
                <span className="theme-swatch">{BOARD_PALETTES[id].tiles.map((c) => <i key={c} style={{ background: c }} />)}</span>
                <small>{ok ? t(`board_${id}`) : `🔒 ${t('unlock_at', { n: unlockLevel('board', id) })}`}</small>
              </button>
            );
          })}
        </div>
      </section>
      <p className="note">{t('as_note')}</p>
    </Screen>
  );
}

// ---------- AMR card collection ----------
export function CardsScreen({ collected, onBack }) {
  const [open, setOpen] = useState(null);
  const lang = getLang();
  const info = (id) => {
    const snake = id[0] === 's';
    return { snake, item: snake ? SNAKE_LESSONS[id] : LADDER_LESSONS[id], txt: lessonText(id, lang) };
  };
  const have = collected.filter((c) => CARD_IDS.includes(c));
  return (
    <Screen title={t('cards_title')} subtitle={t('cards_sub', { n: have.length, total: CARD_IDS.length })} onBack={onBack}>
      <div className="progress-bar"><i style={{ width: `${(have.length / CARD_IDS.length) * 100}%` }} /></div>
      <div className="card-grid">
        {CARD_IDS.map((id) => {
          const got = have.includes(id);
          const { snake, item, txt } = info(id);
          return (
            <button
              key={id}
              className={`amr-card ${snake ? 'bad' : 'good'} ${got ? '' : 'locked'}`}
              style={{ '--c': snake ? item.color : '#12855f' }}
              disabled={!got}
              onClick={() => setOpen(id)}
            >
              <span className="amr-card-icon">{got ? item.icon : '❔'}</span>
              <strong>{got ? txt.title : t('card_locked')}</strong>
              <small>{snake ? `🐍 ${t('card_snake')}` : `🪜 ${t('card_ladder')}`}</small>
            </button>
          );
        })}
      </div>
      {open && (() => {
        const { snake, item, txt } = info(open);
        return (
          <Sheet tone={snake ? 'snake' : 'ladder'}>
            <div className="event-art">
              <Mascot kind={snake ? 'bad' : 'good'} size={90} />
              <span className={`event-icon ${snake ? 'bad' : 'good'}`} style={{ '--c': item.color }}>{item.icon}</span>
            </div>
            <span className={`chip ${snake ? 'bad' : 'good'}`}>{snake ? t('card_snake') : t('card_ladder')}</span>
            <h2>{txt.title}</h2>
            <p className="event-who">{txt.label}</p>
            <div className={`fact-box ${snake ? 'bad' : 'good'}`}><strong>{t('lesson')}</strong><p>{txt.fact}</p></div>
            <button className="listen-btn" onClick={() => speak(`${txt.title}. ${txt.fact}`, lang)}>{t('listen')}</button>
            <button className="btn primary big" onClick={() => { stopSpeaking(); setOpen(null); }}>{t('close')}</button>
          </Sheet>
        );
      })()}
    </Screen>
  );
}

// ---------- Level map: four worlds joined by a path ----------
function Stars({ n, size = '1.1rem' }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${n}/3`}>
      {[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''}>★</i>)}
    </span>
  );
}
export { Stars };

export function LevelMap({ progress, onPick, onBack }) {
  const stars = progress.stars || {};
  return (
    <Screen title={t('map_title')} subtitle={t('map_sub')} step="1/5" onBack={onBack}>
      <div className="level-map">
        <svg className="map-path" viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M30 40 C 90 80, 90 120, 70 140 S 10 200, 30 240 S 90 300, 70 340" fill="none" stroke="#e8c867" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
        </svg>
        {LEVELS.map((L, i) => {
          const locked = L.n > progress.maxLevel;
          const best = stars[L.n] || 0;
          const isNext = !locked && best < PASS_STARS;
          return (
            <button
              key={L.n}
              disabled={locked}
              className={`world ${i % 2 ? 'right' : 'left'} ${locked ? 'locked' : ''} ${isNext ? 'next' : ''}`}
              style={{ '--a': L.frame[0], '--b': L.frame[1] }}
              onClick={() => onPick(L.n)}
            >
              <span className="world-orb">{locked ? '🔒' : L.world}</span>
              <span className="world-body">
                <small className="world-name">{t('level_n', { n: L.n })} · {t(`w${L.n}`)}</small>
                <strong>{t(`lv${L.n}_name`)}</strong>
                <small className="world-tag">{t(`lv${L.n}_tag`)}</small>
                {locked
                  ? <small className="world-lock">🔒 {t('map_lock', { n: L.n - 1 })}</small>
                  : <Stars n={best} />}
                {!locked && L.n > 1 && <small className="world-new">✨ {t(`new_l${L.n}`)}</small>}
              </span>
              {!locked && <span className="world-play">{t('map_play')} ›</span>}
            </button>
          );
        })}
      </div>
    </Screen>
  );
}
// ---------- Daily question ----------
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function dayIndex(key) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % QUESTIONS.length;
}

export function DailySheet({ daily, readAloud, onAnswered, onClose }) {
  const lang = getLang();
  const key = todayKey();
  const qid = QUESTIONS[dayIndex(key)].id;
  const q = getQuestion(qid, lang);
  const order = useMemo(() => shuffledOrder(4), []);
  const [choice, setChoice] = useState(null);
  const right = order.indexOf(q.answer);
  const done = choice !== null;
  const correct = done && choice === right;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const streak = daily.last === todayKey(y) ? daily.streak + 1 : 1;

  useEffect(() => {
    if (readAloud) speak(`${q.q} ${order.map((o, i) => `${'ABCD'[i]}. ${q.options[o]}`).join('. ')}`, lang);
    return () => stopSpeaking();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (i) => {
    if (done) return;
    setChoice(i);
    const ok = i === right;
    if (ok) { sfx.correct(); haptic.correct(); } else { sfx.wrong(); haptic.warn(); }
    onAnswered({ last: key, streak, best: Math.max(daily.best || 0, streak), correct: ok });
  };

  return (
    <Sheet tone="quiz">
      <div className="event-head">
        <span className="cat">{q.categoryInfo.icon} {t('daily_title')}</span>
        <span className="who">🔥 {daily.streak}</span>
      </div>
      <h2 className="question">{q.q}</h2>
      <div className="options">
        {order.map((o, i) => {
          let cls = 'option';
          if (done) { if (i === right) cls += ' correct'; else if (i === choice) cls += ' wrong'; }
          return (
            <button key={i} className={cls} disabled={done} onClick={() => pick(i)}>
              <span className="letter">{'ABCD'[i]}</span>{q.options[o]}
            </button>
          );
        })}
      </div>
      {done && (
        <div className={`feedback ${correct ? 'ok' : 'bad'}`}>
          {correct && <Burst kind="coins" count={10} />}
          <strong className="streak-pop">{correct ? t('daily_correct', { n: streak }) : t('daily_wrong', { n: streak })}</strong>
          <p>{q.explanation}</p>
          <button className="btn primary big" onClick={onClose}>{t('continue')}</button>
        </div>
      )}
      {!done && (
        <>
          <button className="listen-btn" onClick={() => speak(`${q.q} ${order.map((o, i) => `${'ABCD'[i]}. ${q.options[o]}`).join('. ')}`, lang)}>{t('listen')}</button>
          <button className="link" onClick={onClose}>{t('close')}</button>
        </>
      )}
    </Sheet>
  );
}
