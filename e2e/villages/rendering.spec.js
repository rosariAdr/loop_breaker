import { test, expect } from '@playwright/test'
import { enterVillage, VILLAGES } from '../support/villageFixtures.js'

test('polices déclarées avant le chargement de la scène', async ({ page }) => {
  await enterVillage(page, 'greywatch')
  await expect(
    page.locator('head link[rel="stylesheet"][href*="fonts.googleapis.com"]'),
  ).toHaveAttribute('href', /family=Cinzel:.*family=Crimson\+Text:/)
})

for (const [width, height] of [
  [1920, 1080],
  [1366, 768],
  [1280, 1024],
]) {
  test(`canevas fixe et titre de ville dégagé — ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await enterVillage(page, 'ironhaven')
    const canvas = page.getByTestId('game-canvas')
    await expect(canvas).toHaveJSProperty('offsetWidth', 1920)
    const box = await canvas.boundingBox()
    expect(box.width).toBeCloseTo(1920 * Math.min(width / 1920, height / 1080), 0)
    const header = await page.getByTestId('village-header').boundingBox()
    const guild = await page
      .getByRole('button', { name: "Adventurers' Guild", exact: true })
      .boundingBox()
    expect(guild.y).toBeGreaterThan(header.y + header.height)
  })
}

for (const id of Object.keys(VILLAGES)) {
  for (const tick of [10, 15, 19, 22]) {
    test(`${id} ${tick}h — volumes opaques et panneau accessible`, async ({ page }, testInfo) => {
      await enterVillage(page, id, { tick })
      await expect(page.getByTestId('village-scene')).toHaveAttribute('data-village', id)
      const lighting = { 10: 'day', 15: 'afternoon', 19: 'dusk', 22: 'night' }[tick]
      await expect(page.getByTestId('village-background')).toHaveAttribute(
        'src',
        `/villages/${id}/background-${lighting}.png`,
      )
      const church = page.getByRole('button', { name: 'Church of the Old Gods', exact: true })
      await expect(church).toHaveCSS('opacity', '1')
      await expect(church).toHaveCSS('filter', 'none')
      if (tick === 22) {
        await church.click()
        await expect(page.getByText(/is closed — opens at/)).toBeVisible()
      }
      await page.screenshot({
        path: testInfo.outputPath(`${id}-${tick}h.png`),
        animations: 'disabled',
      })
      await page.getByRole('button', { name: 'The Hearth Inn', exact: true }).click()
      await expect(page.getByRole('button', { name: /Rest at the Inn/ })).toBeVisible()
      await page.getByRole('button', { name: '✕ Leave', exact: true }).click()
      await expect(page.getByRole('button', { name: /Rest at the Inn/ })).toHaveCount(0)
    })
  }
}

test('verrouillage : façade opaque, accès refusé', async ({ page }) => {
  await enterVillage(page, 'greywatch', { locked: ['church'] })
  const church = page.getByRole('button', { name: 'Church of the Old Gods', exact: true })
  await expect(church).toHaveCSS('opacity', '1')
  await church.click()
  await expect(page.getByRole('button', { name: /Pray/ })).toHaveCount(0)
  await expect(page.getByText(/Church of the Old Gods —/)).toBeVisible()
})

for (const id of Object.keys(VILLAGES)) {
  test(`héros ${id} : pieds visibles proches du halo, sur le cycle idle entier`, async ({
    page,
  }) => {
    await enterVillage(page, id, { animations: true })
    const frames = new Set()
    for (let frame = 0; frame < 18; frame++) {
      frames.add(await page.getByTestId('hero-avatar').locator('img').getAttribute('src'))
      const gap = await page.getByTestId('hero-avatar').evaluate(async (avatar) => {
        const image = avatar.querySelector('img')
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0)
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
        let bottom = 0
        for (let y = 0; y < canvas.height; y++)
          for (let x = 0; x < canvas.width; x++) {
            if (data[(y * canvas.width + x) * 4 + 3] >= 128) bottom = y + 1
          }
        const rect = image.getBoundingClientRect()
        const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height)
        const feet = rect.y + (rect.height - canvas.height * scale) / 2 + bottom * scale
        const ground = avatar.querySelector('[data-testid="hero-ground"]').getBoundingClientRect()
        return Math.abs(ground.y + ground.height / 2 - feet)
      })
      expect(gap).toBeLessThan(8)
      await page.clock.runFor(112)
    }
    expect(frames.size).toBe(18)
  })
}

test('façades préparées dans la scène de Millhaven', async ({ page }, testInfo) => {
  await enterVillage(page, 'millhaven', { allBuildings: true })
  for (const name of ['Dame Roswyn — Knight Trainer', 'Master Smith']) {
    const building = page.getByRole('button', { name, exact: true })
    const alpha = await building.evaluate(async (el) => {
      const image = el.querySelector('img')
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0)
      return ctx.getImageData(0, 0, 1, 1).data[3]
    })
    expect(alpha).toBe(0)
  }
  await page.screenshot({
    path: testInfo.outputPath('millhaven-all-buildings.png'),
    animations: 'disabled',
  })
})

test('puits illustré dans la scène de Millhaven', async ({ page }) => {
  await enterVillage(page, 'millhaven')
  await expect(page.getByTestId('village-well').locator('img')).toHaveAttribute(
    'src',
    '/villages/greywatch/well.png',
  )
  const background = await page
    .getByTestId('village-well')
    .evaluate((well) => getComputedStyle(well).backgroundImage)
  expect(background).toBe('none')
})

for (const [width, height] of [
  [1920, 1080],
  [1366, 768],
  [1280, 1024],
]) {
  test(`puits et Académie ne se recouvrent pas — ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await enterVillage(page, 'ironhaven')
    const well = await page.getByTestId('village-well').boundingBox()
    const academy = await page
      .getByRole('button', { name: 'Academy of Magic', exact: true })
      .boundingBox()
    // La scène peinte peut séparer les éléments horizontalement, sans les empiler.
    const overlaps =
      well.x < academy.x + academy.width &&
      well.x + well.width > academy.x &&
      well.y < academy.y + academy.height &&
      well.y + well.height > academy.y
    expect(overlaps).toBe(false)
  })
}

test('le héros garde ses couleurs froides sous la lumière nocturne', async ({ page }) => {
  await enterVillage(page, 'greywatch', { tick: 22 })
  const preserved = await page.getByTestId('hero-avatar').evaluate(async (avatar) => {
    const image = avatar.querySelector('img')
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const source = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.filter = getComputedStyle(image).filter
    ctx.drawImage(image, 0, 0)
    const shaded = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let total = 0
    let cold = 0
    for (let i = 0; i < source.length; i += 4) {
      if (source[i + 3] > 200 && source[i] < 80 && source[i + 1] > 80 && source[i + 2] > 80) {
        total++
        if (shaded[i + 2] > shaded[i]) cold++
      }
    }
    return { total, ratio: cold / total }
  })
  expect(preserved.total).toBeGreaterThan(100)
  expect(preserved.ratio).toBeGreaterThan(0.8)
})
