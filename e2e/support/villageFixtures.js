import { expect } from '@playwright/test'
import {
  INITIAL_HERO,
  INITIAL_WORLD,
  INITIAL_META,
  SAVE_VERSION,
} from '../../src/store/initialState.js'

export const VILLAGES = { greywatch: 'Greywatch', millhaven: 'Millhaven', ironhaven: 'Ironhaven' }

// Une save isolée, puis une vraie entrée depuis la carte. Aucun store exposé sur window.
export async function enterVillage(
  page,
  id,
  { tick = 10, allBuildings = false, locked = [], animations = false } = {},
) {
  const save = structuredClone({
    hero: INITIAL_HERO,
    world: INITIAL_WORLD,
    meta: INITIAL_META,
    saveVersion: SAVE_VERSION,
  })
  Object.assign(save.hero, { heroNamed: true, name: 'Testaeril' })
  Object.assign(save.world, {
    currentLocation: id,
    currentNode: id,
    tickCount: tick,
    isNight: tick < 6 || tick >= 21,
    unlockedNodes: Object.keys(VILLAGES),
    buildingLocks: locked,
  })
  if (allBuildings)
    save.world.generatedVillages[id] = {
      buildings: ['merchant', 'alchemy', 'blacksmith', 'master_smith'],
    }
  save.meta.settings = { animations, tutorials: false }
  await page.clock.install({ time: new Date('2026-11-15T09:00:00Z') })
  await page.clock.pauseAt(new Date('2026-11-15T09:00:01Z'))
  await page.addInitScript(
    (payload) => localStorage.setItem('roguelite_save', JSON.stringify(payload)),
    save,
  )
  await page.goto('/')
  await page.getByTestId('wm-map').getByText(VILLAGES[id], { exact: true }).click()
  await expect(page.getByRole('button', { name: 'The Hearth Inn', exact: true })).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
  })
}
