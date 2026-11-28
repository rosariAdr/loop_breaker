import { ArtSlot } from '../../components/parchment'
import { BLD_POS, BLD_FACADES, BUILDING_ART } from './constants'

export default function VilBuilding({
  id,
  info,
  onClick,
  closed = false,
  locked = false,
  lockReason = '',
  position,
}) {
  const p = position ?? BLD_POS[id]
  if (!p || !info) return null
  // BLDUNL05 — un bâtiment verrouillé prime sur « fermé » (raison + 🔒 + grisé).
  const state = locked ? 'locked' : closed ? 'closed' : 'open'
  return (
    <div
      className={`bld${position ? ' bld-scene' : ''}${locked ? ' bld-locked' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={info.name}
      data-testid="village-building"
      data-state={state}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick?.()
        }
      }}
      style={{
        left: `${p.x}%`,
        top: `${p.y}%`,
        ...(position
          ? {
              width: `calc(${p.width}% * var(--village-asset-scale, 1))`,
              zIndex: 10 + Math.round(p.y),
            }
          : {}),
        '--art-bottom': `${BUILDING_ART[id]?.bottomInset ?? 0}%`,
      }}
      onClick={onClick}
      title={locked ? lockReason : closed ? 'Closed' : undefined}
    >
      {/* CONT01/VIL-FACADE01 — façade /buildings/<id>.png : en grand & sans cadre si l'asset
          existe, sinon placeholder légendé encadré. */}
      {BLD_FACADES.has(id) ? (
        <ArtSlot
          className="bld-facade"
          caption={info.name}
          src={BUILDING_ART[id].src}
          w={170}
          h={150}
        />
      ) : (
        <div className="bld-frame">
          <ArtSlot caption={info.name} src={`/buildings/${id}.png`} w={120} h={80} />
        </div>
      )}
      <div className="bld-sign" data-testid={`building-sign-${id}`}>
        <span>{locked ? '🔒' : info.icon}</span>
        {info.name}
        {state !== 'open' && <span className="bld-state">{locked ? 'Locked' : 'Closed'}</span>}
      </div>
    </div>
  )
}
