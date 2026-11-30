import { Screen } from '../components/Layout.jsx';
import { t } from '../i18n/index.js';

const MODES = [
  { id: 'single', icon: '🤖', k: 'mode_single' },
  { id: 'local', icon: '👨‍👩‍👧‍👦', k: 'mode_local' },
  { id: 'challenge', icon: '🎓', k: 'mode_ch' },
  { id: 'camp', icon: '🏫', k: 'mode_camp' }
];

export default function GameMode({ value, onSelect, onBack, onNext }) {
  return (
    <Screen
      title={t('mode_title')}
      subtitle={t('mode_sub')}
      step="1/4"
      onBack={onBack}
      footer={
        <button className="btn primary big" disabled={!value} onClick={onNext}>
          {value ? t('continue') : t('mode_choose')}
        </button>
      }
    >
      <div className="cards">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            className={`card choice ${value === m.id ? 'selected' : ''}`}
            style={{ animationDelay: `${i * 0.08}s` }}
            onClick={() => onSelect(m.id)}
            aria-pressed={value === m.id}
          >
            <span className="emoji">{m.icon}</span>
            <span className="choice-body">
              <strong>{t(`${m.k}_t`)} <em className="badge">{t(`${m.k}_b`)}</em></strong>
              <small>{t(`${m.k}_x`)}</small>
            </span>
            <span className="tick">{value === m.id ? '✔' : ''}</span>
          </button>
        ))}
      </div>
    </Screen>
  );
}
