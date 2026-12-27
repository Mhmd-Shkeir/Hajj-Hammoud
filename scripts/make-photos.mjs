// Makes the two light copies the site uses from every photo a dish uses, out of photos-original:
// public/images/<name>.webp (1080 px wide, sharp when opened on a phone) and <name>-sm.webp (420 px, for grids and thumbnails).
// The admin form uploads into photos-original, and GitHub runs this before publishing.
// To see newly uploaded photos on this computer, run:  npm run photos
// A picture that cannot be read is skipped with a warning: that dish shows the logo, and everything
// else the restaurant saved still goes online.
//
// It encodes WebP with a browser that is already installed (Edge here, Chrome on GitHub).
import { chromium } from '@playwright/test'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { existsSync } from 'node:fs'

const from = path.resolve('photos-original')
const to = path.resolve('public/images')
const sizes = [
  { suffix: '', width: 1080, quality: 0.62 },
  { suffix: '-sm', width: 420, quality: 0.55 },
]
const types = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' }

const dishes = JSON.parse(await readFile('src/data/items.json', 'utf8'))
const used = new Set(dishes.map((dish) => path.basename(dish.image ?? '')))

const browser = await chromium.launch({ channel: process.env.CI ? 'chrome' : 'msedge' })
const page = await browser.newPage()

for (const name of await readdir(from)) {
  const type = types[path.extname(name).toLowerCase()]
  if (!type || !used.has(name)) continue
  const copies = sizes.map((size) => path.join(to, `${path.parse(name).name}${size.suffix}.webp`))
  if (process.argv.includes('--missing') && copies.every((copy) => existsSync(copy))) continue
  const data = (await readFile(path.join(from, name))).toString('base64')
  try {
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
  } catch (error) {
    // "::warning::" makes GitHub list it on the publish run.
    console.log(`::warning file=photos-original/${name}::Could not read this picture, so it was skipped. ${error.message.split('\n')[0]}`)
  }
}

await browser.close()