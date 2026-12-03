import { useEffect } from 'react';
import { Sheet, Mascot, Burst, Avatar } from '../components/Layout.jsx';
import { getQuestion } from '../services/QuestionService.js';
import { correctIndex } from '../engine/GameEngine.js';
import { lessonText } from '../data/board.js';
import { COMBO_POINTS } from '../data/levels.js';
import { POWER_ICON } from '../data/pets.js';
import { WinParty, BuddyComfort, FlowerRain } from './BuddyScreens.jsx';
import { speak, stopSpeaking } from '../services/speech.js';
import { t, getLang } from '../i18n/index.js';

// Reads text aloud once when it appears (if the player turned Read aloud on).
function useAutoRead(text, on) {
  useEffect(() => {
    if (on && text) speak(text, getLang());
    return () => stopSpeaking();
  }, [text, on]);
}

function ListenBtn({ text }) {
  return <button className="listen-btn" onClick={() => speak(text, getLang())}>{t('listen')}</button>;
}

function Who({ player, children }) {
  return (
    <div className="event-who stacked">
      <span className="who-row"><Avatar id={player.avatar} color={player.color} size={30} /> <b>{player.name}</b></span>
      {children && <span className="who-label">{children}</span>}
    </div>
  );
}

export function QuizScreen({ game, player, canAnswer, onAnswer, onChoose, onContinue, readAloud, powers = [], onPower }) {
  const lang = getLang();
  const pend = game.pending;
  const q = getQuestion(pend.questionId, lang);
  const done = pend.answered;
  const right = correctIndex(pend, q);
  const readText = done
    ? `${done.correct ? t('quiz_correct', { points: done.points }) : t('quiz_wrong')} ${q.explanation}`
    : `${q.q} ${pend.order.map((o, i) => `${'ABCD'[i]}. ${q.options[o]}`).join('. ')}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="quiz">
      <div className="event-head">
        <span className="cat">{q.categoryInfo.icon} {q.categoryInfo.label}</span>
        <span className="who"><Avatar id={player.avatar} color={player.color} size={26} /> {player.name}</span>
      </div>
      <h2 className="question">{q.q}</h2>
      {(game.settings.difficulty === 'easy' || pend.hint) && !done && <p className="hint-box">💡 {q.hint}</p>}
      {canAnswer && powers.length > 0 && (
        <div className="power-chips">
          {powers.map((pw) => (
            <button key={pw} className="power-chip" onClick={() => onPower(pw)}>{POWER_ICON[pw]} {t(`pw_${pw}`)}</button>
          ))}
        </div>
      )}
      <div className="options">
        {pend.order.map((origIdx, i) => {
          let cls = 'option';
          const gone = !done && pend.hidden && pend.hidden.includes(i);
          if (gone) cls += ' removed';
          if (done) {
            if (i === right) cls += ' correct';
            else if (i === done.choice) cls += ' wrong';
          }
          return (
            <button key={i} className={cls} disabled={!canAnswer || !!done || gone} onClick={() => onAnswer(i)}>
              <span className="letter">{'ABCD'[i]}</span>
              {q.options[origIdx]}
            </button>
          );
        })}
      </div>
      {!canAnswer && !done && <p className="note">{t('quiz_cpu')}</p>}
      {done && (
        <div className={`feedback ${done.correct ? 'ok' : 'bad'}`}>
          {done.correct && <Burst kind="coins" count={10} />}
          <strong>{done.correct ? t('quiz_correct', { points: done.points }) : t('quiz_wrong')}</strong>
          {done.combo && <div className="combo-card">{t('combo', { n: COMBO_POINTS })}</div>}
          {done.reward === 'choose' && (
            <div className="choose-reward">
              <span className="label">{t('choose_title')}</span>
              <div className="two-btn">
                <button className="btn reward-pick extra" disabled={!canAnswer} onClick={() => onChoose('extra')}>{t('choose_extra')}</button>
                <button className="btn reward-pick shield" disabled={!canAnswer || player.shield} onClick={() => onChoose('shield')}>{t('choose_shield')}</button>
              </div>
              {player.shield && <small className="hint">{t('choose_have')}</small>}
            </div>
          )}
          {done.reward && done.reward !== 'choose' && (
            <div className={`reward-card ${done.reward}`}>
              <span className="reward-icon">{done.reward === 'shield' ? '🛡️' : '🎲'}</span>
              <span>{t(done.reward === 'shield' ? 'reward_shield' : 'reward_extra').replace(/^\S+\s/, '')}</span>
            </div>
          )}
          <p>{q.explanation}</p>
          {canAnswer && done.reward !== 'choose' && <button className="btn primary big" onClick={onContinue}>{t('continue')}</button>}
        </div>
      )}
      {!done && <ListenBtn text={readText} />}
    </Sheet>
  );
}

export function SnakeAlert({ pend, player, canContinue, onContinue, readAloud, isNewCard }) {
  const txt = lessonText(pend.lesson, getLang());
  const readText = `${txt.title} ${txt.label}. ${txt.fact}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="snake">
      <div className="event-art">
        <Mascot kind="bad" size={104} />
        <span className="event-icon bad" style={{ '--c': pend.color }}>{pend.icon}</span>
      </div>
      <span className="chip bad">{t('snake_chip', { from: pend.from, to: pend.to })}</span>
      <h2>{txt.title}</h2>
      <Who player={player}>{txt.label}</Who>
      {pend.half && <span className="chip good">{t('pw_half_note')}</span>}
      <div className="fact-box bad">
        <strong>{t('lesson')}</strong>
        <p>{txt.fact}</p>
      </div>
      {isNewCard && <span className="new-card">{t('card_new')}</span>}
      <ListenBtn text={readText} />
      {canContinue && <button className="btn danger big" onClick={onContinue}>{t('snake_btn')}</button>}
    </Sheet>
  );
}

export function LadderReward({ pend, player, canContinue, onContinue, readAloud, isNewCard }) {
  const txt = lessonText(pend.lesson, getLang());
  const readText = `${txt.title} ${txt.label}. ${txt.fact}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="ladder">
      <div className="event-art">
        <Mascot kind="good" size={104} />
        <span className="event-icon good">{pend.icon}</span>
      </div>
      <span className="chip good">{t('ladder_chip', { from: pend.from, to: pend.to })}</span>
      <h2>{txt.title}</h2>
      <Who player={player}>{txt.label}</Who>
      <div className="fact-box good">
        <strong>{t('ladder_lesson', { points: pend.points })}</strong>
        <p>{txt.fact}</p>
      </div>
      {isNewCard && <span className="new-card">{t('card_new')}</span>}
      <ListenBtn text={readText} />
      {canContinue && <button className="btn primary big" onClick={onContinue}>{t('ladder_btn')}</button>}
    </Sheet>
  );
}

export function ShieldSaved({ pend, player, canContinue, onContinue, readAloud, isNewCard }) {
  const txt = lessonText(pend.lesson, getLang());
  const readText = `${t('shield_title')} ${t('shield_text', { name: player.name, from: pend.from })} ${txt.fact}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="ladder">
      <div className="event-art">
        <Mascot kind="good" size={96} />
        <span className="shield-burst">🛡️</span>
        <Mascot kind="bad" size={60} />
      </div>
      <span className="chip good">{t('shield_chip')}</span>
      <h2>{t('shield_title')}</h2>
      <p className="event-who">{t('shield_text', { name: player.name, from: pend.from })}</p>
      <div className="fact-box good">
        <strong>{t('lesson')} · {txt.title}</strong>
        <p>{txt.fact}</p>
      </div>
      {isNewCard && <span className="new-card">{t('card_new')}</span>}
      {canContinue && <button className="btn primary big" onClick={onContinue}>{t('shield_btn')}</button>}
    </Sheet>
  );
}

export function FinishModal({ pend, player, canContinue, onContinue, readAloud, buddy }) {
  const medal = ['🥇', '🥈', '🥉'][pend.rank - 1] || '🏁';
  const readText = `${t('finish_title', { name: player.name })} ${t('finish_text', { rank: pend.rank, bonus: pend.bonus })}`;
  useAutoRead(readText, readAloud);
  // Player 1's buddy (only player 1 has one).
  const mine = buddy && !buddy.isBot && buddy.pet ? buddy : null;
  // Player 1 won: only the buddy dances, flowers and sparkles fall.
  const party = !!mine && pend.rank === 1 && player.id === mine.id;
  // Someone else won first, or player 1 finished later: the buddy is happy for them and cheers player 1 up.
  const comfort = !!mine && !party && (player.id === mine.id || pend.rank === 1);
  return (
    <>
      <div className="fireworks-layer" aria-hidden="true">
        <Burst kind="fireworks" count={30} />
        <Burst kind="fireworks second" count={24} />
        <Burst kind="fireworks third" count={24} />
      </div>
      {party && <FlowerRain count={40} />}
      <Sheet tone="ladder">
        {party ? (
          <WinParty pet={player.pet} stage={player.petStage || 0} avatar={player.avatar} color={player.color} acc={player.acc} />
        ) : <div className="event-art">
          <Avatar id={player.avatar} color={player.color} size={104} acc={player.acc} className={`winner-av ${player.dance ? `dance-${player.dance}` : ''}`} />
          <span className="event-icon good">{medal}</span>
        </div>}
        {comfort && (
          <BuddyComfort
            pet={mine.pet}
            stage={mine.petStage || 0}
            line={player.id === mine.id ? t('comfort_well', { name: mine.name }) : t('comfort_lose', { name: mine.name })}
          />
        )}
        <h2>{t('finish_title', { name: player.name })}</h2>
        <p>{t('finish_text', { rank: pend.rank, bonus: pend.bonus })}</p>
        {canContinue && <button className="btn primary big" onClick={onContinue}>{t('continue')}</button>}
      </Sheet>
    </>
  );
}

export function BossBite({ pend, player, canContinue, onContinue, readAloud }) {
  const readText = `${t('boss_title')} ${t('boss_text', { name: player.name, to: pend.to })} ${t('boss_fact')}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="snake">
      <div className="event-art"><Mascot kind="bad" size={110} /></div>
      <span className="chip bad">{t('boss_chip', { from: pend.from, to: pend.to })}</span>
      <h2>{t('boss_title')}</h2>
      <p className="event-who">{t('boss_text', { name: player.name, to: pend.to })}</p>
      <div className="fact-box bad"><strong>{t('lesson')}</strong><p>{t('boss_fact')}</p></div>
      <ListenBtn text={readText} />
      {canContinue && <button className="btn danger big" onClick={onContinue}>{t('boss_btn')}</button>}
    </Sheet>
  );
}

export function BossBlocked({ player, canContinue, onContinue, readAloud }) {
  const readText = `${t('shield_title')} ${t('boss_block', { name: player.name })}`;
  useAutoRead(readText, readAloud);
  return (
    <Sheet tone="ladder">
      <div className="event-art">
        <Mascot kind="good" size={96} />
        <span className="shield-burst">🛡️</span>
        <Mascot kind="bad" size={60} />
      </div>
      <span className="chip good">{t('shield_chip')}</span>
      <h2>{t('shield_title')}</h2>
      <p className="event-who">{t('boss_block', { name: player.name })}</p>
      <div className="fact-box good"><strong>{t('lesson')}</strong><p>{t('boss_fact')}</p></div>
      {canContinue && <button className="btn primary big" onClick={onContinue}>{t('shield_btn')}</button>}
    </Sheet>
  );
}

// Shown once when a player starts a level for the first time.
export function LevelIntro({ level, onGo }) {
  return (
    <Sheet>
      <div className="intro-world" style={{ '--a': level.frame[0], '--b': level.frame[1] }}>
        <span>{level.world}</span>
      </div>
      <span className="chip good">{t('level_n', { n: level.n })} · {t(`w${level.n}`)}</span>
      <h2>{t(`lv${level.n}_name`)}</h2>
      <p>{t(`lv${level.n}_tag`)}</p>
      <div className="fact-box good"><strong>{t('intro_new')}</strong><p>{t(`new_l${level.n}`)}</p></div>
      <button className="btn primary big" onClick={onGo}>{t('intro_go')}</button>
    </Sheet>
  );
}