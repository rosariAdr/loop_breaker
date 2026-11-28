import { test, expect } from '@playwright/test'
import { enterVillage } from '../support/villageFixtures.js'

test('repli Stonehaven — les nouvelles façades ne recouvrent pas le puits', async ({ page }) => {
  await page.goto('/e2e/support/village-fallback.html')
  await expect(page.getByTestId('village-header')).toContainText('Stonehaven')
  await page.evaluate(() =>
    Promise.all([...document.images].map((image) => image.decode().catch(() => {}))),
  )
  const well = await page.getByTestId('village-well').boundingBox()
  const academy = await page
    .getByRole('button', { name: 'Academy of Magic', exact: true })
    .boundingBox()
  const overlaps =
    well.x < academy.x + academy.width &&
    well.x + well.width > academy.x &&
    well.y < academy.y + academy.height &&
    well.y + well.height > academy.y
  expect(overlaps).toBe(false)
})

for (const id of ['greywatch', 'millhaven', 'ironhaven']) {
  test(`${id} — enseignes dégagées avec tous les bâtiments`, async ({ page }) => {
    await enterVillage(page, id, { allBuildings: true })
    for (const building of ['inn', 'blacksmith']) {
      const sign = page.getByTestId(`building-sign-${building}`)
      await expect(sign).toBeVisible()
      const ownsPoint = await sign.evaluate((element) => {
        const box = element.getBoundingClientRect()
        return element.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        )
      })
      expect(ownsPoint, `${id}/${building}: enseigne masquée par un autre élément`).toBe(true)
    }
  })

  test(`${id} — le portail sud conserve son couloir dégagé`, async ({ page }, testInfo) => {
    await enterVillage(page, id, { allBuildings: true })
    const scene = await page.getByTestId('village-scene').boundingBox()
    const corridor = {
      left: scene.x + scene.width * 0.43,
      right: scene.x + scene.width * 0.57,
      top: scene.y + scene.height * 0.8,
      bottom: scene.y + scene.height,
    }
    for (const building of await page.getByTestId('village-building').all()) {
      const box = await building.evaluate((element) => {
        const art = element.getBoundingClientRect()
        const sign = element
          .querySelector('[data-testid^="building-sign-"]')
          .getBoundingClientRect()
        return {
          left: Math.min(art.left, sign.left),
          right: Math.max(art.right, sign.right),
          top: Math.min(art.top, sign.top),
          bottom: Math.max(art.bottom, sign.bottom),
        }
      })
      const overlaps =
        box.left < corridor.right &&
        box.right > corridor.left &&
        box.top < corridor.bottom &&
        box.bottom > corridor.top
      expect(
        overlaps,
        `${id}/${await building.getAttribute('aria-label')}: passage sud occupé`,
      ).toBe(false)
    }
    await page.screenshot({
      path: testInfo.outputPath(`${id}-all-buildings.png`),
      animations: 'disabled',
    })
  })
}

test('Ironhaven — la sortie est rejoint le passage peint', async ({ page }) => {
  await enterVillage(page, 'ironhaven')
  const scene = await page.getByTestId('village-scene').boundingBox()
  const exit = page.getByRole('button', { name: 'Leave Ironhaven through the east gate' })
  const box = await exit.boundingBox()
  const x = (box.x + box.width / 2 - scene.x) / scene.width
  const y = (box.y + box.height / 2 - scene.y) / scene.height
  expect(x).toBeGreaterThan(0.75)
  expect(x).toBeLessThan(0.88)
  expect(y).toBeGreaterThan(0.22)
  expect(y).toBeLessThan(0.34)
  await exit.click()
  await expect(page.getByTestId('wm-map')).toBeVisible()
})
