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

const pages = ['', 'a', 'a/menu', 'b', 'b/menu']

for (const path of pages) {
  for (const lang of ['ar', 'en']) {
    test(`/${path} (${lang}) fits the screen, loads its photos and logs no errors`, async ({ page }, info) => {
      const errors: string[] = []
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript((value) => localStorage.setItem('lang', value), lang)
      await page.goto(`/#${path.replace('/', '-')}`)
      await page.evaluate(() => document.fonts.ready)
      await scrollThrough(page)

      await expect
        .poll(() => page.evaluate(() => Array.from(document.images).filter((i) => !i.complete || !i.naturalWidth).length))
        .toBe(0)
      await expect(page.locator('.photo-empty')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])

      const name = `${path.replace('/', '-') || 'chooser'}-${lang}-${info.project.name}`
      await page.screenshot({ path: `screenshots/${name}.png`, fullPage: false })
    })
  }
}

test('controls are big enough to tap, also on the smallest phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of ['a', 'a/menu', 'b', 'b/menu']) {
    await page.goto(`/#${path.replace('/', '-')}`)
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
