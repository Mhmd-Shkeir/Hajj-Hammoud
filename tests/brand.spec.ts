import { expect, test } from '@playwright/test'

test('the restaurant\'s own details are on the landing page', async ({ page }) => {
  await page.goto('/')
  const circles = page.locator('.circles a')
  await expect(circles.nth(1)).toHaveAttribute('href', 'https://wa.me/96179081951')
  await expect(circles.nth(2)).toHaveAttribute('href', 'https://www.instagram.com/hajj_hamoud')
  await expect(circles.nth(3)).toHaveAttribute('href', 'https://www.facebook.com/share/1PGqkafQkH/')
  await expect(page.locator('.map-link')).toHaveAttribute('href', /RGQ8%2BV27/)
  await expect(page.getByRole('heading', { level: 1, name: 'الحج حمود' })).toBeVisible()
  await expect(page.locator('.landing .logo-img')).toHaveCount(1)
  // The logo is the name: nothing is written under it.
  await expect(page.locator('.landing')).not.toContainText('طازج ومشوي')
  await expect(page.locator('.landing')).not.toContainText('الحج حمود')
})

test('footer has the language switch and the social links', async ({ page }) => {
  await page.goto('/#menu')
  await expect(page.locator('.menu-head')).not.toContainText('طازج ومشوي')
  const footer = page.locator('.site-footer')
  await footer.scrollIntoViewIfNeeded()
  await expect(footer.locator('a')).toHaveCount(4)
  await expect(footer.locator('a').first()).toHaveAttribute('href', 'https://www.instagram.com/hajj_hamoud')

  await footer.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(footer.getByText('Follow us')).toBeVisible()
  await footer.getByRole('button', { name: 'عربي' }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})
