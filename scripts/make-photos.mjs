// Makes the two light copies the site uses from every photo in photos-original:
// public/images/<name>.webp (1080 px wide, sharp when opened on a phone) and <name>-sm.webp (420 px, for grids and thumbnails).
// The admin form uploads into photos-original, and GitHub runs this before publishing.
// To see newly uploaded photos on this computer, run:  npm run photos
//
// It encodes WebP with a browser that is already installed (Edge here, Chrome on GitHub).
import { chromium } from '@playwright/test'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const from = path.resolve('photos-original')
const to = path.resolve('public/images')
const sizes = [
  { suffix: '', width: 1080, quality: 0.62 },
  { suffix: '-sm', width: 420, quality: 0.55 },
]
const types = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' }

const browser = await chromium.launch({ channel: process.env.CI ? 'chrome' : 'msedge' })
const page = await browser.newPage()

for (const name of await readdir(from)) {
  const type = types[path.extname(name).toLowerCase()]
  if (!type) continue
  const data = (await readFile(path.join(from, name))).toString('base64')
  for (const size of sizes) {
    const encoded = await page.evaluate(
      async ({ data, type, width, quality }) => {
        const image = new Image()
        image.src = `data:${type};base64,${data}`
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = Math.min(width, image.naturalWidth)
        canvas.height = Math.round((canvas.width * image.naturalHeight) / image.naturalWidth)
        const context = canvas.getContext('2d')
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL('image/webp', quality).split(',')[1]
      },
      { data, type, ...size },
    )
    const target = `${path.parse(name).name}${size.suffix}.webp`
    await writeFile(path.join(to, target), Buffer.from(encoded, 'base64'))
    console.log(`${target}: ${Math.round(Buffer.from(encoded, 'base64').length / 1024)} KB`)
  }
}

await browser.close()