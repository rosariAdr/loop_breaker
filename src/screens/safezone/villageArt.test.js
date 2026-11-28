import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { BUILDING_ART, BLD_POS } from './constants'
import { GREYWATCH_SCENE, VILLAGE_SCENES } from './villageScenes'
import { ZONES } from '../../data/zones'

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

describe('Scènes peintes — structure et assets publiés', () => {
  it('couvre les localités jouables et tous leurs bâtiments possibles', () => {
    const locations = [...ZONES.ashenvale.villages, ZONES.ashenvale.city]
    expect(Object.keys(VILLAGE_SCENES).sort()).toEqual(locations.map((place) => place.id).sort())
    for (const location of locations) {
      const scene = VILLAGE_SCENES[location.id]
      expect(scene.id).toBe(location.id)
      expect(scene.name).toBe(location.name)
      const possibleBuildings = [
        ...location.buildings,
        ...(location.optionalBuildings ?? []).map((b) => b.id),
      ]
      for (const id of possibleBuildings) {
        expect(BUILDING_ART[id], `${location.id}/${id}`).toBeDefined()
        const position = scene.buildings[id]
        expect(position, `${location.id}/${id}`).toBeDefined()
        expect(position.x - position.width / 2).toBeGreaterThan(0)
        expect(position.x + position.width / 2).toBeLessThan(100)
        expect(position.y).toBeGreaterThan(0)
        expect(position.y).toBeLessThan(95)
      }
      for (const lighting of ['day', 'afternoon', 'dusk', 'night']) {
        const png = readFileSync(
          resolve('public', `${scene.root}/background-${lighting}.png`.slice(1)),
        )
        expect(png.readUInt32BE(16)).toBe(1536)
        expect(png.readUInt32BE(20)).toBe(1024)
      }
      const sprites = [...scene.decorations, ...scene.npcs]
      expect(new Set(sprites.map((sprite) => sprite.id)).size).toBe(sprites.length)
      for (const sprite of sprites)
        expect(existsSync(resolve('public', sprite.src.slice(1)))).toBe(true)
      expect(scene.exits.length).toBeGreaterThan(0)
      expect(new Set(scene.exits.map((exit) => exit.id)).size).toBe(scene.exits.length)
    }
  })
})
