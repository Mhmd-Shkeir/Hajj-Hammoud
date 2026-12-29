// Crops the logo to its lettering and saves public/images/logo.webp (640 px wide, on its own black).
// It also prints the logo's main colours, so the site's palette can follow the brand.
// Then it cuts the lettering out of the black into public/images/logo-light.webp, for the white home page.
// Usage:  node scripts/make-logo.mjs "C:\path\to\logo.png"
//         node scripts/make-logo.mjs            only the cut-out, from the logo.webp that is there
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const input = process.argv[2]
const target = path.resolve('public/images/logo.webp')
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
if (input) await cropLogo()
await cutOut()
await browser.close()

async function cropLogo() {
  const bytes = (await readFile(input)).toString('base64')
  const type = input.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'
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
  await writeFile(target, Buffer.from(result.webp, 'base64'))
  console.log(`logo.webp ${result.size.join('x')}, ${Math.round(Buffer.from(result.webp, 'base64').length / 1024)} KB`)
  console.log(`gold ${result.gold}  red ${result.red}`)
}

/** Black becomes see-through, and the soft edges keep the lettering's colour instead of a dark rim. */
async function cutOut() {
  const webp = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/webp;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0)
    const picture = context.getImageData(0, 0, canvas.width, canvas.height)
    const p = picture.data
    for (let i = 0; i < p.length; i += 4) {
      const light = Math.max(p[i], p[i + 1], p[i + 2])
      // Under 24 is the background's own noise; from 170 up is solid lettering.
      const alpha = Math.min(1, Math.max(0, (light - 24) / 146))
      for (let k = 0; k < 3; k++) p[i + k] = alpha ? Math.min(255, p[i + k] / Math.max(alpha, light / 255)) : 0
      // The palest yellow was made for black and fades on white, so it deepens to the logo's darker gold.
      if (p[i] > 180 && p[i + 1] > 150) {
        const pale = Math.min(1, (p[i + 1] - 150) / 80)
        p[i] *= 1 - 0.07 * pale
        p[i + 1] *= 1 - 0.24 * pale
        p[i + 2] *= 1 - 0.55 * pale
      }
      p[i + 3] = Math.round(alpha * 255)
    }
    context.putImageData(picture, 0, 0)
    return canvas.toDataURL('image/webp', 0.92).split(',')[1]
  }, (await readFile(target)).toString('base64'))
  const file = path.resolve('public/images/logo-light.webp')
  await writeFile(file, Buffer.from(webp, 'base64'))
  console.log(`logo-light.webp ${Math.round(Buffer.from(webp, 'base64').length / 1024)} KB`)
}
