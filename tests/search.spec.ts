import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/#menu')
})

test('search finds dishes by name or ingredient, in both languages', async ({ page }) => {
  const box = page.getByRole('searchbox')
  const dish = (name: string) => page.getByRole('heading', { level: 3, name, exact: true })

  // The page is Arabic: an English name still finds the dish.
  await box.fill('FAHITA')
  await expect(dish('فاهيتا')).toBeVisible()

  // An ingredient, typed without its hamza.
  await box.fill('امنتال')
  await expect(dish('ستيك ماشروم')).toBeVisible()
  await expect(dish('فاهيتا')).toHaveCount(0)

  // And the other way round: Arabic typed into the English page.
  await page.locator('.menu-head .lang-toggle').click()
  await box.fill('برغر فطر')
  await expect(dish('Mushroom Burger')).toBeVisible()
})

test('a search with no match says so, and clearing it brings the menu back', async ({ page }) => {
  const cards = page.locator('.card')
  const all = await cards.count()
  await page.getByRole('searchbox').fill('zzzz')
  await expect(cards).toHaveCount(0)
  await expect(page.getByRole('status').filter({ hasText: 'لا يوجد صنف' })).toBeVisible()
  await page.getByRole('button', { name: 'مسح البحث' }).click()
  await expect(cards).toHaveCount(all)
})

test('search stays within the chosen section, and offers the whole menu', async ({ page }) => {
  await page.getByRole('button', { name: 'مشروبات', exact: true }).click()
  await page.getByRole('searchbox').fill('فاهيتا')
  await expect(page.locator('.card')).toHaveCount(0)
  await page.getByRole('button', { name: 'ابحث في كل الأقسام' }).click()
  await expect(page.getByRole('heading', { level: 3, name: 'فاهيتا', exact: true })).toBeVisible()
})

test('the best sellers have their own tab', async ({ page }) => {
  await page.getByRole('button', { name: 'الأكثر مبيعاً', exact: true }).click()
  const cards = page.locator('.card')
  await expect(cards.first()).toBeVisible()
  expect(await cards.count()).toBe(await page.locator('.card.is-top').count())
  await page.getByRole('searchbox').fill('فاهيتا')
  await expect(cards).toHaveCount(1)
})

test('the search and tabs stay on screen, and new results start under them', async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const box = page.getByRole('searchbox')
  await expect(box).toBeInViewport()
  await box.fill('برغر')
  await expect(page.locator('.card h3').first()).toBeInViewport()
  expect((await page.locator('.finder').boundingBox())!.y).toBeLessThanOrEqual(1)
})

test('the tab row shows which way it goes on', async ({ page }) => {
  await page.setViewportSize({ width: 384, height: 800 })
  const row = page.locator('.categories')
  // At the start there is only more ahead; at the far end only more behind.
  await expect(row).toHaveAttribute('data-more', 'end')
  await row.evaluate((el) => el.scrollTo({ left: -el.scrollWidth, behavior: 'instant' }))
  await expect(row).toHaveAttribute('data-more', 'start')
})

test('cancelling the order asks first', async ({ page }) => {
  await page.locator('.card button.add').first().click()
  await page.locator('.cart-bar').click()
  await page.getByRole('button', { name: 'إلغاء الطلب' }).click()
  await page.getByRole('button', { name: 'لا، أبقِه' }).click()
  await expect(page.locator('.cart-lines li')).toHaveCount(1)
  await page.getByRole('button', { name: 'إلغاء الطلب' }).click()
  await page.getByRole('button', { name: 'نعم، ألغِه' }).click()
  await expect(page.locator('.cart-lines li')).toHaveCount(0)
})

test('the send button is on screen however long the form is', async ({ page }) => {
  await page.locator('.card button.add').first().click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()
  await page.getByText('توصيل', { exact: true }).click()
  await page.getByText('Whish Money').click()
  await expect(page.locator('a.send')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.checkout-foot strong')).toBeInViewport({ ratio: 1 })
})
