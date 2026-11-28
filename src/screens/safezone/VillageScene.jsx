import { HeroAvatar } from '../../components/parchment'
import { getVillageLighting, isVillageNpcVisible } from './villageScenes'

function ScenerySprite({ sprite }) {
  return (
    <div
      className="village-sprite"
      data-testid={sprite.id === 'well' ? 'village-well' : undefined}
      style={{
        left: `${sprite.x}%`,
        top: `${sprite.y}%`,
        width: `calc(${sprite.width}% * var(--village-asset-scale, 1))`,
        zIndex: 10 + Math.round(sprite.y),
        '--sprite-bottom': `${sprite.bottomInset ?? 0}%`,
      }}
    >
      <img src={sprite.src} alt={sprite.alt} title={sprite.alt} draggable={false} />
    </div>
  )
}

export default function VillageScene({ scene, tick, heroName, buildings, onLeave, children }) {
  const lighting = getVillageLighting(tick)
  const background = `${scene.root}/background-${lighting}.png`

  return (
    <div className="village-viewport" style={{ '--village-background': `url("${background}")` }}>
      <section
        className={`village-scene village-${lighting}`}
        aria-label={scene.label}
        data-testid="village-scene"
        data-village={scene.id}
        data-lighting={lighting}
      >
        <img
          className="village-background"
          src={background}
          alt={scene.backgroundAlt}
          data-testid="village-background"
          draggable={false}
        />
        {scene.decorations
          .filter((sprite) => !buildings.includes(sprite.replacedBy))
          .map((sprite) => (
            <ScenerySprite key={sprite.id} sprite={sprite} />
          ))}
        {scene.npcs
          .filter((npc) => isVillageNpcVisible(npc, tick))
          .map((npc) => (
            <ScenerySprite key={npc.id} sprite={npc} />
          ))}
        {children}
        <HeroAvatar {...scene.hero} name={heroName} grounded />
        {scene.exits.map((exit) => (
          <button
            key={exit.id}
            className="village-exit"
            style={{ left: `${exit.x}%`, top: `${exit.y}%` }}
            aria-label={exit.label ?? `Leave ${scene.name} through the ${exit.id} gate`}
            title="Return to the world map"
            onClick={onLeave}
          >
            <span aria-hidden="true">↗</span> Map
          </button>
        ))}
      </section>
    </div>
  )
}
