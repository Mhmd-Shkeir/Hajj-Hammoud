import { expect, test, type Page } from '@playwright/test'

/** The message inside the "send on WhatsApp" link, as the restaurant would receive it. */
async function orderMessage(page: Page) {
  const href = await page.locator('a.send').getAttribute('href')
  return new URL(href!).searchParams.get('text')!.replace(/[\u200E\u200F]/g, '')
}

async function addFromSheet(page: Page, itemId: string, note: string) {
  await page.locator(`[data-item="${itemId}"] button`).first().click()
  const sheet = page.locator('dialog.item-sheet')
  await sheet.locator('textarea').fill(note)
  await sheet.locator('button[type="submit"]').click()
  await expect(sheet).toBeHidden()
}

test('landing page has the four circles', async ({ page }) => {
  await page.goto('/')
  const circles = page.locator('.circles a')
  await expect(circles).toHaveCount(4)
  await expect(circles.nth(0)).toHaveAttribute('href', '#menu')
  await expect(circles.nth(1)).toHaveAttribute('href', /^https:\/\/wa\.me\/96179081951$/)
  await circles.nth(0).click()
  await expect(page.locator(`[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"]`)).toBeVisible()
})

test('Arabic first, English in one click, and it is remembered', async ({ page }) => {
  await page.goto('/#menu')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('dir', 'rtl')
  await page.locator('.lang-toggle').click()
  await expect(html).toHaveAttribute('dir', 'ltr')
  await expect(page.getByRole('heading', { name: 'Classic Burger' })).toBeVisible()
  await page.reload()
  await expect(html).toHaveAttribute('lang', 'en')
})

test('notes keep items separate, and the order reads correctly', async ({ page }) => {
  await page.goto('/#menu')
  await addFromSheet(page, '54435ffc-347e-43dd-8eee-c704a18cd508', 'بدون بصل')
  await addFromSheet(page, '54435ffc-347e-43dd-8eee-c704a18cd508', 'بدون كاتشب')
  await addFromSheet(page, '54435ffc-347e-43dd-8eee-c704a18cd508', 'بدون بصل')

  await page.reload()
  await page.locator('.cart-bar').click()
  await expect(page.locator('.cart-lines li')).toHaveCount(2)
  await expect(page.locator('.cart-sheet .total-row strong')).toContainText('1,470,000')

  // "Different note for one of these" turns 2 of a kind into 1 + 1.
  await page.locator('.cart-lines li').first().locator('button.split').click()
  await expect(page.locator('.cart-lines li')).toHaveCount(3)

  // Every line shows its note box with an example; the last piece of a line shows a bin instead of minus.
  const notes = page.locator('.cart-lines .cart-note input')
  await expect(notes).toHaveCount(3)
  await expect(notes.first()).toHaveAttribute('placeholder', /بلا بصل/)
  await expect(page.locator('.cart-lines li').first().getByRole('button', { name: 'حذف' })).toBeVisible()

  await page.locator('.cart-next').click()
  await page.locator('a.send').click()
  await expect(page.locator('em[role="alert"]')).toBeVisible()

  await page.locator('.checkout input[type="text"]').fill('أحمد')
  const message = await orderMessage(page)
  expect(message).toContain('الاسم: أحمد')
  expect(message).toContain('نوع الطلب: استلام من المطعم')
  expect(message).toContain('1. كلاسيك برغر | Classic Burger')
  expect(message).toContain('ملاحظات: بدون بصل')
  expect(message).toContain('ملاحظات: بدون كاتشب')
  expect(message).toContain('المجموع: 1,470,000 L.L.')
  expect(message).toContain('طريقة الدفع: نقداً عند الاستلام')
  expect(message).not.toContain('العنوان')
})

test('delivery asks for an address, adds the location and shows Whish', async ({ page, context }) => {
  await context.grantPermissions(['geolocation', 'clipboard-read', 'clipboard-write'])
  await context.setGeolocation({ latitude: 33.833, longitude: 35.544 })
  await page.goto('/#menu')
  await page.locator('[data-item="12fddb05-0e82-49ec-b06c-4ea8b23cc085"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()

  await page.locator('.checkout input[type="text"]').fill('أحمد')
  await page.getByText('توصيل', { exact: true }).click()
  await page.locator('a.send').click()
  await expect(page.locator('em[role="alert"]')).toHaveText('اكتب عنوان التوصيل')

  await page.locator('.checkout textarea').fill('بعبدا، الشارع العام')
  await page.locator('.location button').click()
  await expect(page.locator('.location a')).toHaveAttribute('href', /q=33\.833000,35\.544000/)

  await page.getByText('Whish Money', { exact: true }).click()
  await page.locator('.whish button').click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('79081951')

  const message = await orderMessage(page)
  expect(message).toContain('نوع الطلب: توصيل')
  expect(message).toContain('طريقة الدفع: Whish Money')
  expect(message).toContain('الدفع: بانتظار التأكيد')
  expect(message).toContain('العنوان: بعبدا، الشارع العام')
  expect(message).toContain('الموقع: https://www.google.com/maps?q=33.833000,35.544000')
  expect(message).toContain('رسوم التوصيل: يحددها المطعم')
})

test('a refused location still lets the customer type an address', async ({ page }) => {
  await page.goto('/#menu')
  await page.locator('[data-item="31d3d368-aeae-4f84-9102-c0b7baca268a"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()
  await page.getByText('توصيل', { exact: true }).click()
  await page.locator('.location button').click()
  await expect(page.locator('.location em')).toBeVisible()
})

test('every dish is a row with a small photo that opens big', async ({ page }) => {
  await page.goto('/#menu')
  const rows = page.locator('.card')
  await expect(rows.first()).toBeVisible()
  expect(await rows.locator('.photo').count()).toBe(await rows.count())
  const drink = page.locator('[data-item="90c0b93d-8495-44b3-ade4-119a3ab4bfa8"]')
  expect((await drink.locator('.photo').boundingBox())!.width).toBeLessThanOrEqual(90)
  await drink.locator('.card-open').click()
  expect((await page.locator('dialog.item-sheet img').boundingBox())!.width).toBeGreaterThan(250)
})

test('an emptied order offers today\'s dishes', async ({ page }) => {
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-lines li').getByRole('button', { name: 'حذف' }).click()
  await expect(page.locator('.empty-offers li')).toHaveCount(3)
  await page.locator('.empty-offers button').first().click()
  await expect(page.locator('.cart-lines li')).toHaveCount(1)
})

test('paying by Whish on delivery waits for the confirmed total', async ({ page }) => {
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()
  await page.getByText('Whish Money', { exact: true }).click()
  await expect(page.locator('.whish p').first()).toContainText('حوّل المبلغ إلى هذا الرقم عبر')
  await page.getByText('توصيل', { exact: true }).click()
  await expect(page.locator('.whish p').first()).toContainText('أرسل الطلب أولاً')
})

test('worded buttons in the order stay on one line', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  for (const button of await page.locator('.cart-sheet .button-text').all()) {
    expect((await button.boundingBox())!.height).toBeLessThanOrEqual(48)
  }
})

test('a dish priced by the day shows no price and is left out of the total', async ({ page }) => {
  await page.goto('/#menu')
  const chicken = page.locator('.card', { has: page.getByRole('heading', { name: 'فروج غاز', exact: true }) })
  await expect(chicken.locator('.price')).toBeHidden()
  await expect(chicken).not.toContainText('حسب اليوم')
  await chicken.locator('button.add').click()
  await expect(page.locator('.cart-bar strong')).toHaveText('يحدده المطعم')

  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  await expect(page.locator('.cart-sheet .total-row strong')).toContainText('+')
  await page.locator('.cart-next').click()
  await page.getByText('Whish Money', { exact: true }).click()
  await expect(page.locator('.whish p').first()).toContainText('أرسل الطلب أولاً')

  const message = await orderMessage(page)
  expect(message).not.toContain('حسب اليوم')
  expect(message).toContain('يحدد المطعم سعرها')
  expect(message).not.toMatch(/(^|\s)0 L\.L\./)
})

test('the order empties once it goes to WhatsApp, and not before', async ({ page, context }) => {
  // Stands in for WhatsApp, so the test does not leave the site.
  await context.route('https://wa.me/**', (route) => route.fulfill({ contentType: 'text/html', body: 'whatsapp' }))
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()

  // Neither a missing name nor a reload loses anything.
  await page.locator('a.send').click()
  await page.reload()
  await page.locator('.cart-bar').click()
  await expect(page.locator('.cart-lines li')).toHaveCount(1)

  await page.locator('.cart-next').click()
  await page.locator('.checkout input[type="text"]').fill('أحمد')
  // Nor does a tap with no connection.
  await context.setOffline(true)
  // That tap still opens a tab: it is waited for, so it is not mistaken for the real send later.
  const nowhere = page.waitForEvent('popup')
  await page.locator('a.send').click()
  await (await nowhere).close()
  await context.setOffline(false)
  await expect(page.locator('.checkout')).toBeVisible()

  await page.getByText('Whish Money').click()
  const whatsapp = page.waitForEvent('popup')
  await page.locator('a.send').click()
  const sent = new URL((await whatsapp).url()).searchParams.get('text')!
  expect(sent).toContain('كلاسيك برغر')
  expect(sent).toContain('رقم Whish: 79 081 951')

  await expect(page.locator('.cart-bar')).toHaveCount(0)
  await expect(page.locator('.cart-lines li')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.cart-bar')).toHaveCount(0)

  // WhatsApp may not have opened: the order can be brought back, for an hour.
  await page.getByRole('button', { name: 'استرجاع طلبك الأخير' }).click()
  await expect(page.locator('.cart-lines li')).toHaveCount(1)
  await expect(page.locator('.restore-bar')).toHaveCount(0)
})

test('a sent order is offered back from the empty order, and not after an hour', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ contentType: 'text/html', body: 'whatsapp' }))
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] button.add').click()
  await page.locator('.cart-bar').click()
  await page.locator('.cart-next').click()
  await page.locator('.checkout input[type="text"]').fill('أحمد')
  await page.locator('a.send').click()

  await expect(page.locator('.empty-restore button')).toBeVisible()
  await page.locator('.empty-restore button').click()
  await expect(page.locator('.cart-lines li')).toHaveCount(1)

  await page.locator('.cart-next').click()
  await page.locator('a.send').click()
  await expect(page.locator('.empty-restore')).toBeVisible()
  await page.evaluate(() => {
    const sent = JSON.parse(localStorage.getItem('restaurant-sent-v1')!)
    localStorage.setItem('restaurant-sent-v1', JSON.stringify({ ...sent, at: sent.at - 61 * 60 * 1000 }))
  })
  await page.reload()
  await expect(page.locator('.cart-dock button')).toHaveCount(0)
})

test('a dish stops at 50, so what is shown is what is ordered', async ({ page }) => {
  await page.goto('/#menu')
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] .card-open').click()
  const plus = page.locator('.item-sheet .stepper button').last()
  for (let i = 0; i < 49; i++) await plus.click()
  await expect(page.locator('.item-sheet output')).toHaveText('50')
  await expect(plus).toBeDisabled()
  await page.locator('.item-sheet button[type="submit"]').click()
  await page.locator('.cart-bar').click()
  await expect(page.locator('.cart-lines output')).toHaveText('50')
  await expect(page.locator('.cart-lines .stepper button').last()).toBeDisabled()

  await page.locator('.sheet-close:visible').click()
  await page.locator('[data-item="54435ffc-347e-43dd-8eee-c704a18cd508"] .card-open').click()
  await expect(page.locator('.item-sheet button[type="submit"]')).toBeDisabled()
})

test('a dish that left the menu is named, not dropped in silence', async ({ page }) => {
  await page.goto('/#menu')
  await page.evaluate(() =>
    localStorage.setItem('restaurant-cart-v1', JSON.stringify([{ key: 'a', itemId: 'no-such-dish', qty: 1, note: '' }])),
  )
  await page.reload()
  const notice = page.locator('.cart-dock .gone-notice')
  await expect(notice).toContainText('أزلنا من طلبك ما لم يعد متوفراً')
  await notice.getByRole('button').click()
  await expect(notice).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.gone-notice')).toHaveCount(0)

  // A dish switched to sold out still has its name, so it is said.
  await page.evaluate(() =>
    localStorage.setItem('restaurant-cart-v1', JSON.stringify([{ key: 'b', itemId: 'test-sold-out', qty: 2, note: '' }])),
  )
  await page.reload()
  await expect(notice.locator('strong')).toHaveText('طبق نافد')
})

test('a price typed without its thousands keeps the dish off the menu', async ({ page }) => {
  await page.goto('/#menu')
  await expect(page.locator('.card').first()).toBeVisible()
  await expect(page.locator('[data-item="short-price"]')).toHaveCount(0)
})
