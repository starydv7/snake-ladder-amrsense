import { useEffect } from 'react';
import { Sheet, Mascot, Burst, Avatar } from '../components/Layout.jsx';
import { getQuestion } from '../services/QuestionService.js';
import { correctIndex } from '../engine/GameEngine.js';
import { boardText } from '../data/board.js';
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

export function QuizScreen({ game, player, canAnswer, onAnswer, onContinue, readAloud }) {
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
      {game.settings.difficulty === 'easy' && !done && <p className="hint-box">💡 {q.hint}</p>}
      <div className="options">
        {pend.order.map((origIdx, i) => {
          let cls = 'option';
          if (done) {
            if (i === right) cls += ' correct';
            else if (i === done.choice) cls += ' wrong';
          }
          return (
            <button key={i} className={cls} disabled={!canAnswer || !!done} onClick={() => onAnswer(i)}>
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
          {done.reward && (
            <div className={`reward-card ${done.reward}`}>
              <span className="reward-icon">{done.reward === 'shield' ? '🛡️' : '🎲'}</span>
              <span>{t(done.reward === 'shield' ? 'reward_shield' : 'reward_extra').replace(/^\S+\s/, '')}</span>
            </div>
          )}
          <p>{q.explanation}</p>
          {canAnswer && <button className="btn primary big" onClick={onContinue}>{t('continue')}</button>}
        </div>
      )}
      {!done && <ListenBtn text={readText} />}
    </Sheet>
  );
}

export function SnakeAlert({ pend, player, canContinue, onContinue, readAloud, isNewCard }) {
  const txt = boardText(pend.from, getLang());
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
  const txt = boardText(pend.from, getLang());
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
  const txt = boardText(pend.from, getLang());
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

export function FinishModal({ pend, player, canContinue, onContinue, readAloud }) {
  const medal = ['🥇', '🥈', '🥉'][pend.rank - 1] || '🏁';
  const readText = `${t('finish_title', { name: player.name })} ${t('finish_text', { rank: pend.rank, bonus: pend.bonus })}`;
  useAutoRead(readText, readAloud);
  return (
    <>
      <div className="fireworks-layer" aria-hidden="true">
        <Burst kind="fireworks" count={30} />
        <Burst kind="fireworks second" count={24} />
        <Burst kind="fireworks third" count={24} />
      </div>
      <Sheet tone="ladder">
        <div className="event-art">
          <Avatar id={player.avatar} color={player.color} size={104} className="winner-av" />
          <span className="event-icon good">{medal}</span>
        </div>
        <h2>{t('finish_title', { name: player.name })}</h2>
        <p>{t('finish_text', { rank: pend.rank, bonus: pend.bonus })}</p>
        {canContinue && <button className="btn primary big" onClick={onContinue}>{t('continue')}</button>}
      </Sheet>
    </>
  );
}
