import { useMemo, useState } from 'react';
import { Screen, Avatar, Dice } from '../components/Layout.jsx';
import { COLORS } from '../theme.js';
import { computeAchievements } from '../engine/achievements.js';
import { levelInfo, MAX_LEVEL, PASS_STARS } from '../data/levels.js';
import { Stars } from './AppScreens.jsx';
import { BOARD_PALETTES } from '../data/rewards.js';
import { drawResultCard, drawCertificate, shareCanvas } from '../services/shareCard.js';
import { t } from '../i18n/index.js';

const MEDALS = ['🥇', '🥈', '🥉', '4️⃣'];

function RewardChip({ r }) {
  if (r.type === 'avatar') return <span className="reward-chip"><Avatar id={r.id} size={34} /> {t('rw_avatar', { name: t(`av_${r.id}`) })}</span>;
  if (r.type === 'dice') return <span className="reward-chip"><Dice value={6} size={28} skin={r.id} /> {t('rw_dice', { name: t(`dice_${r.id}`) })}</span>;
  return (
    <span className="reward-chip">
      <span className="theme-swatch small">{BOARD_PALETTES[r.id].tiles.map((c) => <i key={c} style={{ background: c }} />)}</span>
      {t('rw_board', { name: t(`board_${r.id}`) })}
    </span>
  );
}

export default function GameResults({ results, level, mode, stars = 1, nextOpen = false, newRewards = [], camp, onResetCamp, onReplay, onNextLevel, onHome, onNotice, extra = null }) {
  const confetti = useMemo(
    () => Array.from({ length: 40 }, (_, i) => ({
      left: `${(i * 97) % 100}%`,
      bg: ['#d4a017', '#e85d5d', '#1fbf8a', '#2f6fd6', '#a45bd6'][i % 5],
      dur: `${2.4 + ((i * 13) % 17) / 10}s`,
      delay: `${((i * 7) % 15) / 10}s`
    })),
    []
  );
  const [busy, setBusy] = useState(false);
  const L = levelInfo(level);
  const hasNext = level < MAX_LEVEL;
  const next = hasNext ? levelInfo(level + 1) : null;
  const winner = results[0];
  const passed = stars >= PASS_STARS;
  const champions = level === MAX_LEVEL && passed ? results.filter((r) => !r.isBot && r.finished) : [];

  const share = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const canvas = await drawResultCard(results, level);
      const text = winner.answered
        ? t('share_text', { name: winner.name, n: level, c: winner.correct, a: winner.answered })
        : t('share_text_noq', { name: winner.name, n: level });
      const r = await shareCanvas(canvas, `amrsense-level${level}.png`, text);
      if (r === 'downloaded') onNotice?.(t('share_fail'));
    } catch {
      onNotice?.(t('share_fail'));
    } finally {
      setBusy(false);
    }
  };

  const certificate = async (p) => {
    if (busy) return;
    setBusy(true);
    try {
      const canvas = await drawCertificate(p);
      await shareCanvas(canvas, `amrsense-certificate-${p.name.replace(/\W+/g, '_')}.png`, `🏆 ${p.name} · ${t('cert_champ')}`);
    } catch {
      onNotice?.(t('share_fail'));
    } finally {
      setBusy(false);
    }
  };

  const campRows = camp ? Object.entries(camp.teams).sort((a, b) => b[1].wins - a[1].wins || b[1].points - a[1].points) : [];

  return (
    <>
      <div className="confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <span key={i} style={{ left: c.left, background: c.bg, animationDuration: c.dur, animationDelay: c.delay }} />
        ))}
      </div>
      <Screen
        title={t('res_title', { n: L.n })}
        subtitle={winner ? t('res_wins', { name: winner.name }) : ''}
        footer={
          <div className="result-actions">
            <button className="btn share-btn big" onClick={share} disabled={busy}>{t('res_share')}</button>
            {hasNext && nextOpen && (
              <button className="btn primary big" onClick={onNextLevel}>
                {t('res_next', { icon: next.icon, n: next.n, name: t(`lv${next.n}_name`) })}
              </button>
            )}
            <div className="two-btn">
              <button className="btn ghost-btn" onClick={onHome}>{t('res_home')}</button>
              <button className={`btn ${hasNext && nextOpen ? 'ghost-btn' : 'primary'}`} onClick={onReplay}>{t('res_replay')}</button>
            </div>
          </div>
        }
      >
        <section className="level-banner" style={{ '--a': L.frame[0], '--b': L.frame[1] }}>
          <span className="level-banner-icon">{L.icon}</span>
          <div>
            <strong>{t('level_n', { n: L.n })} · {t(`lv${L.n}_name`)}</strong>
            <small>{hasNext ? (nextOpen ? t('res_unlocked', { n: next.n, name: t(`lv${next.n}_name`) }) : t('stars_need', { n: next.n })) : passed ? t('res_all') : t('stars_tip')}</small>
          </div>
        </section>

        <section className={`card stars-card ${passed ? 'pass' : ''}`}>
          <div className="label">{t('stars_title')}</div>
          <Stars n={stars} size="2.6rem" />
          <small>{passed ? (hasNext ? t('stars_ok', { n: next.n }) : t('res_all')) : t('stars_tip')}</small>
        </section>

        {extra}

        {newRewards.length > 0 && (
          <section className="card unlock-card">
            <div className="label">{t('res_new')}</div>
            <div className="reward-list">{newRewards.map((r) => <RewardChip key={`${r.type}${r.id}`} r={r} />)}</div>
          </section>
        )}

        {champions.length > 0 && (
          <section className="card cert-card">
            <span className="cert-icon">📜</span>
            <div className="cert-list">
              {champions.map((p) => (
                <button key={p.id} className="btn ghost-btn" onClick={() => certificate(p)} disabled={busy}>
                  <Avatar id={p.avatar} color={p.color} size={28} /> {t('res_cert')} · {p.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {results.map((r, i) => {
          const badges = computeAchievements(r);
          return (
            <section key={r.id} className="card result" style={{ borderLeftColor: COLORS[r.color].hex, animationDelay: `${0.15 + i * 0.1}s` }}>
              <div className="result-head">
                <span className="medal">{MEDALS[r.rank - 1]}</span>
                <Avatar id={r.avatar} color={r.color} size={50} />
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.finished ? t('res_reached') : t('res_stopped', { n: r.position })}</small>
                </div>
                <div className="pts"><strong>{r.points}</strong><small>{t('pts', { n: '' }).trim()}</small></div>
              </div>
              <div className="knowledge">
                <span>{r.answered ? t('res_knowledge', { c: r.correct, a: r.answered, p: r.accuracy }) : t('res_noq')}</span>
                <span>🪜 {r.ladders} · 🐍 {r.snakes}{r.shieldsUsed ? ` · 🛡️ ${r.shieldsUsed}` : ''}</span>
              </div>
              {badges.length > 0 && (
                <div className="badges">
                  {badges.map((b) => <span key={b.id} className="badge-chip">{b.icon} {t(`ach_${b.id}`)}</span>)}
                </div>
              )}
            </section>
          );
        })}

        {mode === 'camp' && camp && (
          <section className="card camp-card">
            <div className="label">{t('camp_board')}</div>
            <small>{t('camp_games', { n: camp.games })}</small>
            {campRows.map(([name, v], i) => (
              <div key={name} className="camp-row">
                <span className="camp-rank">{i + 1}</span>
                <Avatar id={v.avatar} color={v.color} size={30} />
                <strong>{name}</strong>
                <span>{t('camp_wins', { n: v.wins })}</span>
                <small>{t('camp_pts', { n: v.points })}</small>
              </div>
            ))}
            <button className="link" onClick={onResetCamp}>{t('camp_reset')}</button>
          </section>
        )}
        <p className="note">{t('res_note')}</p>
      </Screen>
    </>
  );
}
