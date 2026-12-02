import { avatarUri, SHAPES } from '../art/avatars.js';
import { accUri } from '../art/accessories.js';
import { COLORS } from '../theme.js';
import { t } from '../i18n/index.js';

// Standard screen: a slim top bar (Back on the left, step progress on the right),
// then a left-aligned title, scrolling content and a sticky footer.
export function Screen({ title, subtitle, step, onBack, children, footer, right }) {
  const [cur, total] = step ? step.split('/').map(Number) : [0, 0];
  return (
    <div className="screen">
      {/* Back button and steps stay fixed at the top while the page scrolls. */}
      {(onBack || step || right) && (
        <div className="top-bar sticky-bar">
          {onBack ? (
            <button className="back-btn" onClick={onBack} aria-label={t('back')}>
              <span className="back-arrow">‹</span> {t('back')}
            </button>
          ) : <span />}
          {step && (
            <div className="steps" aria-label={t('step', { cur, total })}>
              {Array.from({ length: total }, (_, i) => (
                <i key={i} className={i < cur ? (i === cur - 1 ? 'now' : 'done') : ''} />
              ))}
              <span>{t('step', { cur, total })}</span>
            </div>
          )}
          {right}
        </div>
      )}
      <header className="top">
        <h1 className="title-pop" key={title}>{title}</h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </header>
      <main className="content">{children}</main>
      {footer && <footer className="foot">{footer}</footer>}
    </div>
  );
}

// Avatar artwork, optionally on a coloured token disc with a colour-blind shape.
export function Avatar({ id, color, size = 48, shape = false, className = '', acc = null }) {
  const hex = color ? COLORS[color]?.hex : null;
  const accSrc = acc ? accUri(acc) : null;
  return (
    <span
      className={`avatar ${hex ? 'on-disc' : ''} ${className}`}
      style={{ width: size, height: size, ...(hex ? { background: hex } : null) }}
    >
      <img src={avatarUri(id)} alt="" draggable="false" />
      {accSrc && <img className="avatar-acc" src={accSrc} alt="" draggable="false" />}
      {shape && color && (
        <svg className="shape-badge" viewBox="-6 -6 12 12" aria-hidden="true">
          <circle r="5.6" fill="#fff" />
          <path d={SHAPES[color]} fill={hex} transform="scale(.85)" />
        </svg>
      )}
    </span>
  );
}

export function Mascot({ kind = 'good', size = 96 }) {
  return (
    <img
      className={`mascot ${kind}`}
      src={avatarUri(kind === 'good' ? 'drdhaal' : 'superbug')}
      alt={t(kind === 'good' ? 'mascot_good' : 'mascot_bad')}
      style={{ width: size, height: size }}
      draggable="false"
    />
  );
}

const PIPS = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]
};
// Face placement on the cube: front 1, right 2, top 3, bottom 4, left 5, back 6.
const FACE_CLASS = { 1: 'f-front', 2: 'f-right', 3: 'f-top', 4: 'f-bottom', 5: 'f-left', 6: 'f-back' };
// Rotation that brings each face to the front.
const SHOW = {
  1: 'rotateX(-18deg) rotateY(24deg)',
  2: 'rotateX(-18deg) rotateY(-66deg)',
  3: 'rotateX(-108deg) rotateY(24deg)',
  4: 'rotateX(72deg) rotateY(24deg)',
  5: 'rotateX(-18deg) rotateY(114deg)',
  6: 'rotateX(-18deg) rotateY(204deg)'
};

export function Dice({ value, rolling, size = 64, skin = 'gold' }) {
  return (
    <div className={`dice-scene skin-${skin}`} style={{ '--s': `${size}px` }} aria-label={`Dice ${value || ''}`}>
      <div className={`cube ${rolling ? 'tumble' : ''}`} style={rolling ? undefined : { transform: SHOW[value || 1] }}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className={`face ${FACE_CLASS[n]}`}>
            {Array.from({ length: 9 }, (_, i) => <span key={i} className={PIPS[n].includes(i) ? 'pip' : ''} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sheet({ tone = 'neutral', children }) {
  return (
    <div className="overlay">
      <div className={`sheet ${tone}`} role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}

// One-shot burst of particles (fireworks, coins). Pure CSS, removed by its parent.
export function Burst({ kind = 'fireworks', count = 28 }) {
  const colors = ['#ffd54f', '#ff7043', '#66bb6a', '#42a5f5', '#ec407a', '#ab47bc'];
  return (
    <div className={`burst ${kind}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * 360;
        const d = 60 + ((i * 37) % 70);
        return (
          <i
            key={i}
            style={{
              '--a': `${a}deg`,
              '--d': `${d}px`,
              '--c': colors[i % colors.length],
              animationDelay: `${(i % 4) * 0.06}s`
            }}
          >{kind === 'coins' ? '🪙' : ''}</i>
        );
      })}
    </div>
  );
}
