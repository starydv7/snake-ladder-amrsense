import { Screen, Avatar } from '../components/Layout.jsx';
import { AVATAR_GROUPS, BOT_AVATARS, COLORS, COLOR_KEYS } from '../theme.js';
import { REWARD_AVATARS, unlockLevel } from '../data/rewards.js';
import { t } from '../i18n/index.js';

function Token({ color, avatar }) {
  if (!avatar) return <span className="token-preview empty">?</span>;
  return <Avatar key={`${avatar}${color}`} id={avatar} color={color || 'teal'} size={50} className="token-preview pop-in" />;
}

function ColorPicker({ value, taken, onPick }) {
  return (
    <div className="reveal">
      <div className="label">{t('step2')}</div>
      <div className="chips">
        {COLOR_KEYS.map((c) => {
          const isTaken = taken.includes(c);
          return (
            <button
              key={c}
              disabled={isTaken}
              className={`swatch ${value === c ? 'on' : ''}`}
              style={{ background: COLORS[c].hex }}
              onClick={() => onPick(c)}
              aria-label={`${t(`col_${c}`)}${isTaken ? ` (${t('taken')})` : ''}`}
              title={t(`col_${c}`)}
            >
              {isTaken ? '✕' : value === c ? '✔' : ''}
            </button>
          );
        })}
      </div>
      <small className="hint">{value ? t('colour_is', { c: t(`col_${value}`) }) : t('colour_taken')}</small>
    </div>
  );
}

function AvatarPicker({ groups, value, taken, onPick, completed }) {
  return (
    <div>
      <div className="label">{t('step1')}</div>
      {groups.map((g) => (
        <div key={g.id} className="avatar-group">
          {g.id !== 'bots' && <small className="group-label">{t(`grp_${g.id}`)}</small>}
          <div className="chips">
            {g.items.map((id) => {
              const need = g.id === 'rewards' ? unlockLevel('avatar', id) : 0;
              const locked = need > completed;
              const isTaken = id !== value && taken.includes(id);
              return (
                <button
                  key={id}
                  disabled={isTaken || locked}
                  className={`avatar-btn ${value === id ? 'on' : ''} ${locked ? 'locked' : ''}`}
                  onClick={() => onPick(id)}
                  aria-label={`${t(`av_${id}`)}${isTaken ? ` (${t('taken')})` : ''}${locked ? ` (${t('unlock_at', { n: need })})` : ''}`}
                  title={locked ? t('unlock_at', { n: need }) : t(`av_${id}`)}
                >
                  <Avatar id={id} size={40} />
                  {locked && <span className="lock">🔒</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PlayerSetup({ players, count, bot, mode, completed, onChange, onBotChange, onBack, onNext }) {
  const active = players.slice(0, count);
  const hasBot = count === 1;
  const allColors = [...active.map((p) => p.color), hasBot ? bot.color : null].filter(Boolean);
  const allAvatars = [...active.map((p) => p.avatar), hasBot ? bot.avatar : null].filter(Boolean);
  const groups = [...AVATAR_GROUPS, { id: 'rewards', items: REWARD_AVATARS }];
  const nameKey = mode === 'camp' ? 'team_n' : 'player_n';

  const update = (i, patch) => onChange(players.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));

  const ready = active.filter((p) => p.avatar && p.color).length + (hasBot && bot.avatar && bot.color ? 1 : 0);
  const total = count + (hasBot ? 1 : 0);
  const allReady = ready === total;

  return (
    <Screen
      title={t('setup_title')}
      subtitle={t('setup_sub')}
      step="4/5"
      onBack={onBack}
      footer={
        <button className="btn primary big" disabled={!allReady} onClick={onNext}>
          {allReady ? t('setup_next') : t('setup_ready', { ready, total })}
        </button>
      }
    >
      {active.map((p, i) => {
        const done = p.avatar && p.color;
        return (
          <section className={`card player-card ${done ? 'is-ready' : ''}`} key={i} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="player-head">
              <Token color={p.color} avatar={p.avatar} />
              <input
                className="text-input"
                value={p.name}
                maxLength={15}
                placeholder={t('name_ph', { name: t(nameKey, { n: i + 1 }) })}
                onChange={(e) => update(i, { name: e.target.value })}
                aria-label={t(nameKey, { n: i + 1 })}
              />
              <span className={`ready-chip ${done ? 'ok' : ''}`}>{done ? t('ready_ok') : `P${i + 1}`}</span>
            </div>

            <AvatarPicker groups={groups} value={p.avatar} taken={allAvatars} completed={completed} onPick={(a) => update(i, { avatar: a })} />

            {p.avatar && (
              <ColorPicker value={p.color} taken={allColors.filter((c) => c !== p.color)} onPick={(c) => update(i, { color: c })} />
            )}
          </section>
        );
      })}

      {hasBot && (
        <section className={`card player-card bot ${bot.avatar && bot.color ? 'is-ready' : ''}`}>
          <div className="player-head">
            <Token color={bot.color} avatar={bot.avatar} />
            <div className="bot-title">
              <strong>{t('bot_title')}</strong>
              <small>{t('bot_sub')}</small>
            </div>
            <span className={`ready-chip ${bot.avatar && bot.color ? 'ok' : ''}`}>{bot.avatar && bot.color ? t('ready_ok') : 'CPU'}</span>
          </div>
          <AvatarPicker groups={[{ id: 'bots', items: BOT_AVATARS }]} value={bot.avatar} taken={allAvatars} completed={completed} onPick={(a) => onBotChange({ ...bot, avatar: a })} />
          {bot.avatar && (
            <ColorPicker value={bot.color} taken={allColors.filter((c) => c !== bot.color)} onPick={(c) => onBotChange({ ...bot, color: c })} />
          )}
        </section>
      )}
    </Screen>
  );
}
