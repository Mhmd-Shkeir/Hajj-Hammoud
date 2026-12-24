import { expect, test } from '@playwright/test'

// These run on the phone projects only: they are about touch, speed and weight.
test.beforeEach(async ({}, info) => test.skip(info.project.name === 'desktop'))

test('offers swipe and the dots follow', async ({ page }) => {
  await page.goto('/#menu')
  const dots = page.locator('.dots button')
  await expect(dots.nth(0)).toHaveAttribute('aria-current', 'true')
  // Swipe to the last offer the way a finger would: by scrolling the strip itself.
  await page.locator('.offers ul').evaluate((el) => el.scrollTo({ left: -el.scrollWidth, behavior: 'instant' }))
  await expect(dots.last()).toHaveAttribute('aria-current', 'true')
  await dots.first().tap()
  await expect(dots.first()).toHaveAttribute('aria-current', 'true')
})

test('a whole order can be made with taps only', async ({ page }) => {
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').tap()
  await expect(page.locator('.toast')).toHaveText('أُضيف إلى طلبك')
  await page.locator('.cart-bar').tap()
  await page.locator('.cart-next').tap()
  await page.locator('.checkout input[type="text"]').fill('أحمد')
  await expect(page.locator('a.send')).toBeVisible()
  await page.locator('.cart-sheet .sheet-close').tap()
  await expect(page.locator('dialog.cart-sheet')).toBeHidden()
})

test('weight and speed on a slow phone connection', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone')
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  // Start from an empty cache, as a first-time visitor would.
  await client.send('Network.setCacheDisabled', { cacheDisabled: true })
  // Roughly a slow 4G line: 1.6 Mbit/s down, 150 ms delay.
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  })
  const bytes: Record<string, number> = {}
  page.on('response', async (response) => {
    const type = response.request().resourceType()
    const size = Number((await response.allHeaders())['content-length'] ?? 0)
    bytes[type] = (bytes[type] ?? 0) + size
  })

  await page.goto('about:blank')
  const start = Date.now()
  await page.goto('/#menu')
  await page.locator('.offers img').first().waitFor()
  await expect.poll(() => page.evaluate(() => (document.querySelector('.offers img') as HTMLImageElement).complete)).toBe(true)
  const firstView = Date.now() - start
  const total = Object.values(bytes).reduce((sum, n) => sum + n, 0)
  console.log(
    `first view ready in ${(firstView / 1000).toFixed(1)} s; ` +
      `${Math.round(total / 1024)} KB loaded (` +
      Object.entries(bytes)
        .map(([type, n]) => `${type} ${Math.round(n / 1024)}`)
        .join(', ') +
      ' KB)',
  )
  expect(firstView).toBeLessThan(8000)
})
