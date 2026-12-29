# Hajj Hamoud menu

A front-end only menu with a cart. Orders are sent as a pre-filled WhatsApp message.
No server, no database, no subscription.

## Run it

```powershell
npm run dev
```

Then open the address it prints. `#menu` is the menu page.

## Check it

```powershell
npm run build
```

```powershell
npm test
```

The tests use the Edge that comes with Windows, and save screenshots in `screenshots/`. They run
against their own copy of the menu in `tests/menu/`, so changes in the admin form cannot break
them. Before publishing, `scripts/check-site.mjs` checks the real menu opens and has a WhatsApp
number; if not, the last good site stays online.

## Change the content

| What | File |
|---|---|
| Name, WhatsApp, Whish, social links, map, delivery fee | `src/data/restaurant.json` |
| Dishes and prices | `src/data/dishes/`, one file per dish; `order` sets its place |
| Categories, offers | `src/data/categories.json`, `offers.json` |
| English for common food words | `scripts/food-words.json` |
| Arabic and English wording | `src/data/strings.json` |
| Which photo each dish uses | the `image` of each dish; files in `photos-original/` |

These hold the restaurant's real menu and numbers. `whatsappNumber` is where orders go (country
code first, digits only).

## Admin form

The restaurant edits dishes, offers, photos and details at https://app.pagescms.org (set up by
`.pages.yml`). A save is a commit to `main`, which `.github/workflows/publish.yml` publishes.
Pull before changing anything here.

Only the Arabic has to be typed. English left empty in a dish, category or offer is filled in by
`scripts/translate.mjs` when the save is published, and saved back so it can be corrected in the
form. English typed by a person is never changed.

## Put it online

Push to `main`: GitHub builds the site and publishes it to https://hajj-hamoud.github.io (built
files only, in the `hajj-hamoud` organization). The older address,
https://mhmd-shkeir.github.io/Hajj-Hammoud/, only forwards there: it is
`scripts/old-link.html`, served from this repository's `gh-pages` branch.

Cloudflare Pages copies that repository to https://hajj-hamoud.pages.dev after every publish (project
`hajj-hamoud`, no build step). The printed QR code opens this address. Its updates come through
GitHub: without it the copy stays online but stops changing.

If publishing on GitHub fails, publish from this computer instead. It refuses while GitHub has
saves from the admin form that this computer does not:

```powershell
npm run deploy
```

## Printed card

`print/table-card-a6.pdf` is the table card and `print/qr-code.png` the code alone. If the address
changes, change it in `scripts/make-card.mjs`, then:

```powershell
npm run card
```

## Photos

Originals live in `photos-original/` (JPG, PNG or WebP, square looks best). The admin
form uploads there, and publishing makes the light copies the site uses. After pulling new
photos, make them on this computer too:

```powershell
npm run photos
```
