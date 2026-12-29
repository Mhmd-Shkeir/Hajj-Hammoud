// Makes what gets printed, in print/: the QR code alone, and the A6 table card with it.
// If the site's address changes, change it here, run this, and print the cards again.
// Usage:  npm run card
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

// The QR encoder that ships inside npm on Windows, so nothing has to be installed.
const require = createRequire(import.meta.url)
const vendor = path.join(path.dirname(process.execPath), 'node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode')
const QRCode = require(vendor)
const Level = require(path.join(vendor, 'QRErrorCorrectLevel'))

const project = path.resolve('.')
const url = 'https://hajj-hamoud.pages.dev/'
// The highest error correction: still scans with a scratch or a splash of sauce on it.
const qr = new QRCode(-1, Level.H)
qr.addData(url)
qr.make()
const n = qr.getModuleCount()
let squares = ''
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules[y][x]) squares += `M${x + 4} ${y + 4}h1v1h-1z`
const size = n + 8
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path fill="#000" d="${squares}"/></svg>`

const out = project + '/print'
mkdirSync(out, { recursive: true })
writeFileSync(out + '/qr-code.svg', svg)

const b64 = (file) => readFileSync(file).toString('base64')
const fonts = [400, 700]
  .flatMap((weight) =>
    [['arabic', 'U+0600-06FF,U+200C-200F'], ['latin', 'U+0000-00FF']].map(
      ([set, range]) =>
        `@font-face{font-family:Plex;font-weight:${weight};unicode-range:${range};src:url(data:font/woff2;base64,${b64(`${project}/node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-${set}-${weight}-normal.woff2`)}) format('woff2')}`,
    ),
  )
  .join('')

// An A6 card (105 x 148 mm) for the tables and the counter.
const card = `<!doctype html><html dir="rtl"><style>${fonts}
@page { size: 105mm 148mm; margin: 0 }
* { margin: 0; box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { width: 105mm; height: 148mm; overflow: hidden; display: flex; flex-direction: column; align-items: center; background: #f8f4ec; color: #221d1b; font-family: Plex; text-align: center }
header { width: 100%; height: 47mm; display: grid; place-items: center; background: #000; border-bottom: 1.6mm solid #c92a45 }
header img { width: 62mm }
h1 { margin-top: 7mm; font-size: 7.4mm; line-height: 1.35; font-weight: 700 }
h2 { direction: ltr; font-size: 4.2mm; font-weight: 400; color: #6a615b }
.code { width: 60mm; height: 60mm; margin-top: 4.5mm; padding: 1.5mm; border-radius: 4mm; background: #fff; border: 0.8mm solid #c92a45 }
.code svg { display: block; width: 100%; height: 100% }
p { margin-top: auto; padding-bottom: 5.5mm; font-size: 4mm; line-height: 1.5 }
p b { direction: ltr; unicode-bidi: isolate; color: #c92a45 }
</style>
<header><img src="data:image/svg+xml;base64,${b64(project + '/public/images/logo.svg')}" alt=""></header>
<h1>امسح لترى قائمة الطعام</h1>
<h2>Scan to see our menu</h2>
<div class="code">${svg}</div>
<p>للطلب عبر واتساب <b>79 081 951</b></p></html>`

const browser = await chromium.launch({ channel: 'msedge' })
const code = await browser.newPage({ viewport: { width: 2000, height: 2000 } })
await code.setContent(`<body style="margin:0">${svg.replace('<svg ', '<svg width="2000" height="2000" ')}</body>`)
await code.screenshot({ path: out + '/qr-code.png' })

// 105 mm is 396.85 CSS pixels; the scale gives 300 dots per inch.
const page = await browser.newPage({ viewport: { width: 397, height: 560 }, deviceScaleFactor: 3.125 })
await page.setContent(card)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: out + '/table-card-a6.png' })
await page.pdf({ path: out + '/table-card-a6.pdf', width: '105mm', height: '148mm', printBackground: true })
await browser.close()
console.log(`Made the cards for ${url}`)
