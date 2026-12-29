// Run before publishing: the built site, with the restaurant's latest saves, must open and show its
// menu, and must know where to send orders. If not, publishing stops and the last good site stays up.
// Usage:  npm run build, then  node scripts/check-site.mjs
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { readDishes } from './dishes.mjs'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' }
const restaurant = JSON.parse(await readFile('src/data/restaurant.json', 'utf8'))

const browser = await chromium.launch({ channel: process.env.CI ? 'chrome' : 'msedge' })
const page = await browser.newPage()
const problems = []
page.on('pageerror', (error) => problems.push(`The page failed: ${error.message}`))
// Served straight from dist/, with no server to start.
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url())
  if (url.host !== 'site.local') return route.abort()
  const name = url.pathname.slice(1) || 'index.html'
  try {
    await route.fulfill({ body: await readFile(path.join('dist', name)), contentType: types[path.extname(name)] })
  } catch {
    await route.fulfill({ status: 404 })
  }
})
await page.goto('http://site.local/#menu')
const dishes = await page
  .locator('.card')
  .first()
  .waitFor({ timeout: 15000 })
  .then(() => page.locator('.card').count(), () => 0)
await browser.close()

for (const { file, dish } of readDishes())
  if (!dish.soldOut && !dish.dailyPrice && !(dish.price >= 1000))
    console.log(`::warning file=${file}::"${dish.name?.ar}" is not on the site: its price is ${dish.price || 'empty'}.`)

if (dishes === 0) problems.push('The menu shows no dishes.')
if (!/^\d{8,15}$/.test(restaurant.whatsappNumber ?? ''))
  problems.push('The WhatsApp number is missing or not digits only, so orders would not arrive.')

if (problems.length > 0) {
  // "::error::" makes GitHub show it on the publish run.
  for (const problem of problems) console.log(`::error::${problem}`)
  process.exit(1)
}
console.log(`The menu opens with ${dishes} dishes.`)
