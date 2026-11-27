// Kit de composants UI « parchemin » partagé (design ref UI of Loop Breaker).
// ArtSlot affiche une vraie sprite (src) ou un placeholder pointillé légendé.

import { useState, useEffect } from 'react'

/**
 * DEVBP02 — Emplacement d'illustration : affiche la sprite `src`, ou un placeholder
 * pointillé légendé si l'image est absente/404 (repli gracieux).
 * @param {object} props
 * @param {string} props.caption - légende (placeholder + alt logique)
 * @param {string} [props.src] - URL de la sprite
 * @param {number} props.w - largeur (px)
 * @param {number} props.h - hauteur (px)
 * @param {boolean} [props.round] - coins arrondis
 * @param {boolean} [props.glow] - halo doré
 * @param {object} [props.style] - styles inline additionnels
 * @param {string} [props.className] - classes CSS additionnelles
 */
export function ArtSlot({ caption, src, w, h, round, glow, style, className = '' }) {
  // Fallback gracieux : si l'image (src) est absente/404, on retombe sur le placeholder légendé.
  // On mémorise QUEL src a échoué → si src change, on retente sans useEffect.
  const [failedSrc, setFailedSrc] = useState(null)
  const showImg = src && failedSrc !== src
  return (
    <div
      className={`art-slot ${round ? 'round' : ''} ${glow ? 'glow-gold' : ''} ${className}`}
      style={{ width: w, height: h, ...style }}
    >
      {showImg ? (
        // PERF-IMG01 — lazy-loading des assets (bâtiments/façades, etc.)
        <img src={src} alt="" loading="lazy" draggable={false} onError={() => setFailedSrc(src)} />
      ) : (
        <span className="as-cap">{caption}</span>
      )}
    </div>
  )
}

// Avatar héros chibi (idle animé, ou walking pendant un voyage) + halo + plaque.
// idleFrames > 1 → cycle /sprites/hero/<idle|walking>/NN.png ; sinon sprite statique `src`.
// WM-AVATAR — walkFps 14 → 28 : pendant un voyage la POSITION glisse à la même vitesse
// (transition CSS 1.8s, cf. TRV04) mais le cycle de marche défile 2× plus vite → le perso
// fait visiblement ~2× plus de pas sur le même trajet (sans aller plus vite sur la carte).
/**
 * DEVBP02 — Avatar chibi du héros (sprite animé idle/marche) positionné en %.
 * @param {object} props
 * @param {string|number} props.x - position horizontale (ex. '50%')
 * @param {string|number} props.y - position verticale
 * @param {string} [props.name] - nom affiché sur la plaque
 * @param {string} [props.src] - sprite statique (si `idleFrames` ≤ 1)
 * @param {number} [props.idleFrames] - nb de frames du cycle idle (>1 → animé)
 * @param {number} [props.fps] - cadence du cycle idle
 * @param {boolean} [props.walking] - joue le cycle de marche
 * @param {number} [props.walkFrames] - nb de frames de marche
 * @param {number} [props.walkFps] - cadence de marche
 * @param {boolean} [props.grounded] - ancrage au sol des scènes village (opt-in)
 */
export function HeroAvatar({
  x,
  y,
  name = 'Kael',
  src,
  idleFrames = 18,
  fps = 9,
  walking = false,
  walkFrames = 24,
  walkFps = 28,
  grounded = false,
}) {
  const animated = idleFrames > 1
  const [frame, setFrame] = useState(0)

  const dir = walking ? 'walking' : 'idle'
  const frames = walking ? walkFrames : idleFrames
  const animFps = walking ? walkFps : fps

  useEffect(() => {
    if (!animated) return undefined
    // Préchargement pour éviter le scintillement au 1er cycle
    for (let i = 0; i < frames; i++) {
      const im = new Image()
      im.src = `/sprites/hero/${dir}/${String(i).padStart(2, '0')}.png`
    }
    const id = setInterval(() => setFrame((f) => (f + 1) % frames), Math.round(1000 / animFps))
    return () => clearInterval(id)
  }, [animated, dir, frames, animFps])

  const frameSrc = animated
    ? `/sprites/hero/${dir}/${String(frame % frames).padStart(2, '0')}.png`
    : src

  return (
    <div
      className={`hero-avatar${grounded ? ' hero-grounded' : ''}`}
      data-testid="hero-avatar"
      style={{ left: x, top: y }}
    >
      <div className="hero-sprite">
        {frameSrc ? (
          <img src={frameSrc} alt="" draggable={false} />
        ) : (
          <span className="as-cap" style={{ fontSize: 9 }}>
            hero
          </span>
        )}
      </div>
      <div className="hero-glow" data-testid="hero-ground" />
      <div className="hero-name">{name}</div>
    </div>
  )
}

// Trail à l'encre pointillée (courbe) entre 2 points dans un calque 1920×1080
export function Trail({ from, to, danger, bend = 0 }) {
  const midx = (from[0] + to[0]) / 2 + bend
  const midy = (from[1] + to[1]) / 2 - Math.abs(bend) * 0.4
  const d = `M ${from[0]} ${from[1]} Q ${midx} ${midy} ${to[0]} ${to[1]}`
  return (
    <svg
      className={`trail ${danger ? 'danger' : ''}`}
      style={{ inset: 0, width: '100%', height: '100%' }}
    >
      <path d={d} />
    </svg>
  )
}

// Médaillon de lieu sur la carte
export function MapNode({ node, onClick, onHover }) {
  const { x, y, name, size, tag, art, artSrc, glow, locked, dungeon } = node
  return (
    <div
      className={`node size-${size} ${locked ? 'locked' : ''} ${dungeon ? 'dungeon' : ''}`}
      style={{ left: x, top: y }}
      onClick={() => {
        if (!locked && onClick) onClick(node)
      }}
      onMouseEnter={() => onHover && onHover(node, true)}
      onMouseLeave={() => onHover && onHover(node, false)}
    >
      <div className={`node-medallion ${glow ? 'glow-' + glow : ''}`}>
        {dungeon ? (
          <span className="q">?</span>
        ) : (
          <ArtSlot caption={art} src={artSrc} w="76%" h="76%" round={size !== 'major'} />
        )}
        {locked && <span className="lock-badge">🔒</span>}
      </div>
      <div className="node-name">{name}</div>
      {tag && (
        <div className="node-tag" style={{ color: tag.color }}>
          {tag.text}
        </div>
      )}
    </div>
  )
}

// Cadre décoratif parchemin (compass = double-filet + fioritures d'angle ; vine ; wood)
/**
 * DEVBP02 — Cadre décoratif « parchemin » (bordure + ornement).
 * @param {object} props
 * @param {'compass'|'vine'|string} [props.variant] - style d'ornement
 */
export function ParchmentFrame({ variant = 'compass' }) {
  return (
    <>
      <div className={`frame-border frame-${variant}`} />
      {variant === 'compass' &&
        ['tl', 'tr', 'bl', 'br'].map((c) => (
          <svg key={c} className={`frame-corner ${c}`} viewBox="0 0 54 54" fill="none">
            <path
              d="M4 50 Q4 14 14 8 Q26 2 40 4"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M10 50 Q10 20 20 14 Q30 10 42 12"
              stroke="currentColor"
              strokeWidth="1.4"
              fill="none"
              opacity=".6"
            />
            <circle cx="44" cy="8" r="3.4" fill="currentColor" />
          </svg>
        ))}
    </>
  )
}

// Sidebar / journal (partagée — rendue par App au-dessus du .map-area)
function Field({ k, children, cls }) {
  return (
    <div className="sb-field">
      <div className="sb-key">{k}</div>
      <div className={`sb-val ${cls || ''}`}>{children}</div>
    </div>
  )
}

export function Sidebar({
  style = 'scroll',
  location,
  zone,
  actions = [],
  idleLog,
  deity,
  demonLord,
  tokens,
  nextAchievement,
}) {
  return (
    <div className="sidebar">
      <div className={`scroll-panel style-${style}`}>
        <Field k="Location">
          {location} <span style={{ color: 'var(--ink-soft)' }}>· {zone}</span>
        </Field>
        <Field k="Deity" cls={deity ? '' : 'muted'}>
          {deity || 'No deity chosen'}
        </Field>
        <Field k="Demon Lord" cls="danger">
          ⚡ {demonLord}
        </Field>
        <Field k="Reputation">🪙 {tokens} tokens</Field>

        {/* UI-ACHIEVE-PREVIEW — accomplissement le plus proche */}
        {nextAchievement && (
          <div
            data-testid="next-achievement"
            style={{
              marginTop: 8,
              padding: '8px 10px',
              borderRadius: 8,
              background: 'rgba(201,169,110,.12)',
              border: '1px solid var(--parchment-shadow, #3a2818)',
            }}
          >
            <div className="t-label" style={{ marginBottom: 3 }}>
              🏆 Next Achievement
            </div>
            <div
              style={{
                fontFamily: 'var(--font-head)',
                fontWeight: 700,
                color: 'var(--ink)',
                fontSize: 13,
              }}
            >
              {nextAchievement.name}
            </div>
            <div style={{ color: 'var(--ink-soft)', fontSize: 11, marginBottom: 4 }}>
              {nextAchievement.desc}
            </div>
            <div
              role="progressbar"
              aria-label={`Achievement: ${nextAchievement.name}`}
              aria-valuenow={nextAchievement.current}
              aria-valuemin={0}
              aria-valuemax={nextAchievement.target}
              style={{
                height: 5,
                borderRadius: 3,
                background: 'rgba(0,0,0,.25)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, nextAchievement.pct * 100)}%`,
                  height: '100%',
                  background: 'var(--gold, #c0a060)',
                }}
              />
            </div>
            <div
              style={{ color: 'var(--ink-soft)', fontSize: 10, marginTop: 2, textAlign: 'right' }}
            >
              {nextAchievement.current}/{nextAchievement.target}
              {nextAchievement.reward?.stat
                ? ` · +${nextAchievement.reward.stat.amount} ${nextAchievement.reward.stat.name}`
                : ''}
            </div>
          </div>
        )}

        {idleLog && (
          <>
            <div className="sb-divider" />
            <div className="t-label" style={{ marginBottom: 8 }}>
              Idle Log
            </div>
            <div className="idle-log">
              {idleLog.length === 0 && (
                <div className="sb-val muted" style={{ fontSize: 14 }}>
                  None active
                </div>
              )}
              {idleLog.map((e, i) => (
                <div className="idle-entry" key={i}>
                  <span className="dot">◆</span>
                  <span>
                    {e.text} {e.gain && <span className="gain">{e.gain}</span>}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="sb-divider" />
        <div className="sb-actions">
          <div className="t-label">Actions</div>
          {actions.map((a, i) => (
            <button
              key={i}
              className={`pbtn wide ${a.primary ? 'primary' : ''}`}
              onClick={a.onClick}
              disabled={a.disabled}
              title={a.hint || ''}
            >
              <span className="pbtn-ico">{a.ico}</span>
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
