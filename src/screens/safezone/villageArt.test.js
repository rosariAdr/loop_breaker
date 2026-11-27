import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { BUILDING_ART, BLD_POS } from './constants'
import { GREYWATCH_SCENE } from './villageScenes'

describe('VIL-FIX01 — intégrité des façades et ancres de scène', () => {
  it('référence des fichiers existants, sans doublons ni marges hors image', () => {
    const sources = Object.values(BUILDING_ART).map((art) => art.src)
    expect(new Set(sources).size).toBe(sources.length)
    for (const [id, art] of Object.entries(BUILDING_ART)) {
      expect(BLD_POS[id], id).toBeDefined()
      expect(existsSync(resolve('public', art.src.slice(1))), art.src).toBe(true)
      expect(art.bottomInset).toBeGreaterThanOrEqual(0)
      expect(art.bottomInset).toBeLessThan(20)
    }
  })

  it('garde chaque bâtiment et décor dans le repère du fond', () => {
    for (const [id, position] of Object.entries(GREYWATCH_SCENE.buildings)) {
      expect(BUILDING_ART[id], id).toBeDefined()
      expect(position.x - position.width / 2).toBeGreaterThan(0)
      expect(position.x + position.width / 2).toBeLessThan(100)
      expect(position.y).toBeGreaterThan(0)
      expect(position.y).toBeLessThan(100)
    }
    const sprites = [...GREYWATCH_SCENE.decorations, ...GREYWATCH_SCENE.npcs]
    expect(new Set(sprites.map((sprite) => sprite.id)).size).toBe(sprites.length)
    for (const sprite of sprites) {
      expect(existsSync(resolve('public', sprite.src.slice(1))), sprite.id).toBe(true)
    }
  })
})
