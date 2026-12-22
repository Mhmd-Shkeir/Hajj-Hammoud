// Crops the logo to its lettering and saves public/images/logo.webp (640 px wide, on its own black).
// It also prints the logo's main colours, so the site's palette can follow the brand.
// Usage:  node scripts/make-logo.mjs "C:\path\to\logo.png"
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const input = process.argv[2]
if (!input) throw new Error('Give the logo file as the first argument.')

const bytes = (await readFile(input)).toString('base64')
const type = input.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
const result = await page.evaluate(
  async ({ data, mime }) => {
    const image = new Image()
    image.src = `data:${mime};base64,${data}`
    await image.decode()
    const { naturalWidth: w, naturalHeight: h } = image
    const source = document.createElement('canvas')
    source.width = w
    source.height = h
    const context = source.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, w, h).data

    // Bounding box of everything that is not (almost) black.
    let [x0, y0, x1, y1] = [w, h, 0, 0]
    const gold = []
    const red = []
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]]
        if (Math.max(r, g, b) < 40) continue
        x0 = Math.min(x0, x)
        y0 = Math.min(y0, y)
        x1 = Math.max(x1, x)
        y1 = Math.max(y1, y)
        if (r > 200 && g > 150 && b < 130) gold.push([r, g, b])
        else if (r > 190 && g < 90 && b > 40) red.push([r, g, b])
      }
    }
    const average = (list) => list.reduce((sum, c) => sum.map((v, k) => v + c[k]), [0, 0, 0]).map((v) => Math.round(v / list.length))
    const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')

    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.06)
    x0 = Math.max(0, x0 - pad)
    y0 = Math.max(0, y0 - pad)
    x1 = Math.min(w, x1 + pad)
    y1 = Math.min(h, y1 + pad)
    const out = document.createElement('canvas')
    out.width = 640
    out.height = Math.round((640 * (y1 - y0)) / (x1 - x0))
    const outContext = out.getContext('2d')
    outContext.fillStyle = '#000'
    outContext.fillRect(0, 0, out.width, out.height)
    outContext.drawImage(source, x0, y0, x1 - x0, y1 - y0, 0, 0, out.width, out.height)
    return {
      webp: out.toDataURL('image/webp', 0.9).split(',')[1],
      size: [out.width, out.height],
      gold: hex(average(gold)),
      red: hex(average(red)),
    }
  },
  { data: bytes, mime: type },
)
await browser.close()

const target = path.resolve('public/images/logo.webp')
await writeFile(target, Buffer.from(result.webp, 'base64'))
console.log(`logo.webp ${result.size.join('x')}, ${Math.round(Buffer.from(result.webp, 'base64').length / 1024)} KB`)
console.log(`gold ${result.gold}  red ${result.red}`)
