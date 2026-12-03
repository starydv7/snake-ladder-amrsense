import { Avatar, Mascot } from '../components/Layout.jsx';
import { t } from '../i18n/index.js';

const ORBS = [
  { e: '🦠', l: '6%', t: '9%', s: 1.1, d: '0s' },
  { e: '💊', l: '78%', t: '7%', s: 1, d: '1.2s' },
  { e: '🧼', l: '80%', t: '40%', s: 0.9, d: '.6s' },
  { e: '💉', l: '4%', t: '40%', s: 0.9, d: '2s' }
];

export default function GameHome({ saved, onPlay, onQuick, onResume, onDiscard, daily, dailyDone, onDaily, cardsCount, cardsTotal, onCards, onSettings, onExitApp, tiles, profile }) {
  return (
    <div className={`screen home ${saved ? 'has-saved' : ''}`}>
      <div className="aurora" aria-hidden="true"><span /><span /><span /></div>
      <div className="sparkles" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 70}%`, animationDelay: `${(i % 6) * 0.5}s` }} />
        ))}
      </div>
      {ORBS.map((o) => (
        <span key={o.e} className="orb" style={{ left: o.l, top: o.t, animationDelay: o.d, '--sc': o.s }} aria-hidden="true">{o.e}</span>
      ))}

      <div className="home-nav">
        {onExitApp && <button className="round-btn exit-app" onClick={onExitApp} aria-label="AMRsense">‹</button>}
        <button className="nav-pill" onClick={onCards}>🃏 {t('nav_cards')} <b>{t('cards_count', { n: cardsCount, total: cardsTotal })}</b></button>
        {profile}
        <button className="round-btn" onClick={onSettings} aria-label={t('nav_settings')}>⚙️</button>
      </div>

      <div className="home-hero">
        <div className="emblem" aria-hidden="true">
          <div className="emblem-ring" />
          <div className="emblem-core">
            <span className="emblem-snake">🐍</span>
            <span className="emblem-ladder">🪜</span>
            <span className="emblem-dice">🎲</span>
          </div>
          <span className="emblem-mascot"><Mascot kind="good" size={54} /></span>
        </div>
        <p className="brand-kicker">{t('home_kicker')}</p>
        <h1 className="brand-title">{t('home_title')}</h1>
        <p className="brand-sub">{t('home_sub')}</p>
        <div className="feature-row">
          {[['🧠', 'feat_q'], ['👨‍👩‍👧‍👦', 'feat_p'], ['📴', 'feat_off']].map(([i, k], n) => (
            <span key={k} className="feature" style={{ animationDelay: `${0.5 + n * 0.12}s` }}><b>{i}</b>{t(k)}</span>
          ))}
        </div>
      </div>

      {tiles}

      <div className="home-actions">
        <button className={`daily-card ${dailyDone ? 'done' : ''}`} onClick={onDaily} disabled={dailyDone}>
          <span className="daily-flame">{daily.streak > 0 ? '🔥' : '✨'}</span>
          <span className="daily-text">
            <strong>{t('daily_title')}</strong>
            <small>{dailyDone ? t('daily_done') : daily.streak > 0 ? t('streak', { n: daily.streak }) : t('streak_none')}{daily.best > 1 ? ` · ${t('streak_best', { n: daily.best })}` : ''}</small>
          </span>
          {!dailyDone && <span className="daily-go">{t('daily_go')} ›</span>}
        </button>

        {saved && (
          <div className="resume-card">
            <div className="resume-avatars">
              {saved.players.map((p) => <Avatar key={p.id} id={p.avatar} color={p.color} size={36} />)}
            </div>
            <div className="resume-text">
              <strong>{t('resume_title')}</strong>
              <small>{t('resume_info', { n: saved.players.length, name: saved.players[saved.turn]?.name })}</small>
            </div>
            <button className="btn primary resume-btn" onClick={onResume}>{t('resume_btn')}</button>
            <button className="link resume-discard" onClick={() => { if (window.confirm(t('resume_discard_q'))) onDiscard(); }}>{t('resume_discard')}</button>
          </div>
        )}
        <button className="btn primary big play-btn" onClick={onPlay}>
          {saved ? t('new_game') : t('play_now')}
        </button>
        <div className="quick">
          <small className="quick-title">{t('quick_title')}</small>
          <div className="two-btn">
            <button className="btn ghost-btn quick-btn" onClick={() => onQuick('2p')}>
              <Avatar id="girl" color="red" size={30} /><Avatar id="boy" color="blue" size={30} className="overlap" /><span className="quick-label">{t('quick_2p')}</span>
            </button>
            <button className="btn ghost-btn quick-btn" onClick={() => onQuick('bot')}>
              <Avatar id="child" color="orange" size={30} /><Avatar id="robot" color="teal" size={30} className="overlap" /><span className="quick-label">{t('quick_bot')}</span>
            </button>
          </div>
        </div>
        <p className="small-note">{t('play_note')}</p>
      </div>
    </div>
  );
}
