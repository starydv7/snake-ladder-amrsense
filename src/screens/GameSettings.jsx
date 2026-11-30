import { Screen } from '../components/Layout.jsx';
import { levelInfo } from '../data/levels.js';
import { t } from '../i18n/index.js';

function Group({ label, value, options, onChange }) {
  return (
    <section className="card setting">
      <div className="label">{label}</div>
      <div className="seg">
        {options.map((o) => (
          <button key={o.id} disabled={o.disabled} className={`seg-btn ${value === o.id ? 'on' : ''}`} onClick={() => onChange(o.id)}>
            <strong>{t(o.k)}</strong>
            <small>{t(`${o.k}_x`)}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

// The level was chosen on the level map; show it here so players know where they are.
function LevelBanner({ level }) {
  const L = levelInfo(level);
  return (
    <section className="level-banner" style={{ '--a': L.frame[0], '--b': L.frame[1] }}>
      <span className="level-banner-icon">{L.world}</span>
      <div>
        <strong>{t('gs_level_now', { n: L.n, world: t(`w${L.n}`) })} · {t(`lv${L.n}_name`)}</strong>
        <small>{t(`new_l${L.n}`)}</small>
      </div>
    </section>
  );
}
export default function GameSettings({ settings, unlocked, hasBot, onChange, onBack, onStart }) {
  const set = (k) => (v) => onChange({ ...settings, [k]: v });
  return (
    <Screen
      title={t('gs_title')}
      subtitle={t('gs_sub')}
      step="5/5"
      onBack={onBack}
      footer={<button className="btn primary big" onClick={onStart}>{t('gs_start', { n: settings.level })}</button>}
    >
      <LevelBanner level={settings.level} />

      {hasBot && (
        <Group label={t('gs_bot')} value={settings.botLevel} onChange={set('botLevel')} options={[
          { id: 'easy', k: 'bot_easy' }, { id: 'medium', k: 'bot_med' }, { id: 'hard', k: 'bot_hard' }
        ]} />
      )}

      <Group label={t('gs_freq')} value={settings.questionFrequency} onChange={set('questionFrequency')} options={[
        { id: 'light', k: 'fq_light' }, { id: 'standard', k: 'fq_std' }, { id: 'learning', k: 'fq_learn' }
      ]} />

      <Group label={t('gs_dur')} value={settings.duration} onChange={set('duration')} options={[
        { id: 'quick', k: 'du_quick' }, { id: 'standard', k: 'du_std' }, { id: 'extended', k: 'du_ext' }
      ]} />

      <Group label={t('gs_rule')} value={settings.winningRule} onChange={set('winningRule')} options={[
        { id: 'exact_100', k: 'ru_exact' }, { id: 'bounce', k: 'ru_bounce' }
      ]} />

      <Group label={t('gs_six')} value={settings.extraRollOnSix ? 'on' : 'off'} onChange={(v) => onChange({ ...settings, extraRollOnSix: v === 'on' })} options={[
        { id: 'off', k: 'six_off' }, { id: 'on', k: 'six_on' }
      ]} />
    </Screen>
  );
}
