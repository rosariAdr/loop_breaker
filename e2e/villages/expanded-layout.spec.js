import { test, expect } from '@playwright/test'
import { enterVillage, VILLAGES } from '../support/villageFixtures.js'
import { VILLAGE_SCENES } from '../../src/screens/safezone/villageScenes.js'

for (const id of Object.keys(VILLAGES)) {
  test(`${id} — la scène reprend la hauteur du bandeau et conserve son ratio`, async ({ page }) => {
    await enterVillage(page, id)
    const scene = page.getByTestId('village-scene')
    const geometry = await scene.evaluate((element) => {
      const box = element.getBoundingClientRect()
      const village = element.parentElement.parentElement.getBoundingClientRect()
      return {
        top: box.top - village.top,
        bottom: village.bottom - box.bottom,
        ratio: box.width / box.height,
      }
    })
    expect(geometry.top).toBeCloseTo(22, 0)
    expect(geometry.bottom).toBeCloseTo(22, 0)
    expect(geometry.ratio).toBeCloseTo(1.5, 4)
    const header = await page.getByTestId('village-header').boundingBox()
    expect(header.height).toBeLessThan(60)
    await expect(page.getByTestId('village-header')).toContainText(VILLAGES[id])
  })

  test(`${id} — façades, décors et héros reprennent le grossissement B`, async ({
    page,
  }, testInfo) => {
    await enterVillage(page, id, { allBuildings: true })
    await page.mouse.move(0, 0)
    const scene = await page.getByTestId('village-scene').boundingBox()
    // La taille de base exclut l'animation de survol laissée par le clic sur la carte.
    const innWidth = await page
      .getByRole('button', { name: 'The Hearth Inn', exact: true })
      .evaluate((element) => parseFloat(getComputedStyle(element).width))
    const well = await page.getByTestId('village-well').boundingBox()
    const hero = await page
      .getByTestId('hero-avatar')
      .getByAltText('', { exact: true })
      .boundingBox()
    expect(innWidth / scene.width).toBeCloseTo(
      (VILLAGE_SCENES[id].buildings.inn.width * 1.2) / 100,
      4,
    )
    expect(well.width / scene.width).toBeCloseTo(
      (VILLAGE_SCENES[id].decorations.find((sprite) => sprite.id === 'well').width * 1.2) / 100,
      4,
    )
    expect(hero.width / scene.width).toBeCloseTo(0.108, 4)
    await page.screenshot({
      path: testInfo.outputPath(`${id}-expanded.png`),
      animations: 'disabled',
    })
  })

  for (const tick of [10, 22]) {
    test(`${id} ${tick}h — les enseignes et le nom du héros restent dégagés`, async ({
      page,
    }, testInfo) => {
      await enterVillage(page, id, { tick, allBuildings: true })
      await expect(page.getByTestId('village-building')).toHaveCount(
        Object.keys(VILLAGE_SCENES[id].buildings).length,
      )
      const name = await page
        .getByTestId('hero-avatar')
        .getByText('Testaeril', { exact: true })
        .boundingBox()
      for (const building of await page.getByTestId('village-building').all()) {
        const label = await building.getAttribute('aria-label')
        const sign = building.locator('[data-testid^="building-sign-"]')
        const ownsPoint = await sign.evaluate((element) => {
          const box = element.getBoundingClientRect()
          return [0.1, 0.5, 0.9].every((x) =>
            element.contains(
              document.elementFromPoint(box.x + box.width * x, box.y + box.height / 2),
            ),
          )
        })
        expect(ownsPoint, `${id}/${label}: enseigne masquée`).toBe(true)
        const box = await building.boundingBox()
        const gap = Math.max(
          box.x - name.x - name.width,
          name.x - box.x - box.width,
          box.y - name.y - name.height,
          name.y - box.y - box.height,
        )
        expect(gap, `${id}/${label}: nom du héros recouvert`).toBeGreaterThanOrEqual(0)
      }
      if (tick === 22)
        await page.screenshot({
          path: testInfo.outputPath(`${id}-expanded-night.png`),
          animations: 'disabled',
        })
    })
  }
}
