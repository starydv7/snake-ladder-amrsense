import { Screen } from '../components/Layout.jsx';
import { t } from '../i18n/index.js';

const OPTIONS = [
  { n: 1, icon: '🤖', k: 'c1' },
  { n: 2, icon: '👫', k: 'c2' },
  { n: 3, icon: '👨‍👩‍👦', k: 'c3' },
  { n: 4, icon: '👨‍👩‍👧‍👦', k: 'c4' }
];

export default function PlayerCount({ mode, count, onSelect, onBack, onNext }) {
  const camp = mode === 'camp';
  const options = mode === 'local' || camp ? OPTIONS.filter((o) => o.n > 1) : OPTIONS;
  const modeLabel = { local: t('count_sub_local'), challenge: t('count_sub_ch'), camp: t('count_sub_camp') }[mode];
  return (
    <Screen
      title={t('count_title')}
      subtitle={modeLabel}
      step="3/5"
      onBack={onBack}
      footer={
        <button className="btn primary big" disabled={!count} onClick={onNext}>
          {count ? t('count_next') : t('count_choose')}
        </button>
      }
    >
      <div className="grid2">
        {options.map((o, i) => (
          <button
            key={o.n}
            className={`card tile ${count === o.n ? 'selected' : ''}`}
            style={{ animationDelay: `${i * 0.07}s` }}
            onClick={() => onSelect(o.n)}
            aria-pressed={count === o.n}
          >
            <span className="tile-icon">{camp ? '🏫' : o.icon}</span>
            <strong>{camp ? t(`t${o.n}_t`) : t(`${o.k}_t`)}</strong>
            <small>{camp ? t('team_x') : t(`${o.k}_x`)}</small>
          </button>
        ))}
      </div>
      <p className="note">
        {count ? `${count === 1 ? t('count_note_bot') : t('count_note_n', { n: count })} ${t('count_note_more')}` : t('count_none')}
      </p>
    </Screen>
  );
}
