import { expect, test, type Page } from '@playwright/test'

async function scrollThrough(page: Page) {
  // Lazy photographs only load once they have been near the screen.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 300) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 60))
    }
    window.scrollTo(0, 0)
  })
}

const pages = ['', 'menu']

for (const path of pages) {
  for (const lang of ['ar', 'en']) {
    test(`/#${path} (${lang}) fits the screen, loads its photos and logs no errors`, async ({ page }, info) => {
      const errors: string[] = []
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript((value) => localStorage.setItem('lang', value), lang)
      await page.goto(`/#${path}`)
      await page.evaluate(() => document.fonts.ready)
      await scrollThrough(page)

      await expect
        .poll(() => page.evaluate(() => Array.from(document.images).filter((i) => !i.complete || !i.naturalWidth).length))
        .toBe(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])

      const name = `${path || 'landing'}-${lang}-${info.project.name}`
      await page.screenshot({ path: `screenshots/${name}.png`, fullPage: false })
    })
  }
}

test('controls are big enough to tap, also on the smallest phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of ['', 'menu']) {
    await page.goto(`/#${path}`)
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('button, a, input, textarea'))
        .filter((el) => el.offsetParent !== null && !el.closest('dialog, .dots'))
        .map((el) => ({ el: el.outerHTML.slice(0, 80), box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 44 || box.height < 44)
        .map(({ el, box }) => `${Math.round(box.width)}x${Math.round(box.height)} ${el}`),
    )
    expect(small, path).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
  }
})

test('the name stays on one line in the menu bar, whatever the phone', async ({ page }) => {
  for (const lang of ['ar', 'en']) {
    await page.goto('/#menu')
    await page.evaluate((value) => localStorage.setItem('lang', value), lang)
    await page.reload()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 359, 360, 375, 390, 412]) {
      await page.setViewportSize({ width, height: 700 })
      const lines = await page.locator('.menu-head h1').evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)))
      expect(lines, `${lang} ${width}`).toBe(1)
    }
  }
})
