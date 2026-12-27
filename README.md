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

The tests use the Edge that comes with Windows, and save screenshots in `screenshots/`.

## Change the content

| What | File |
|---|---|
| Name, WhatsApp, Whish, social links, map, delivery fee | `src/data/restaurant.json` |
| Categories, dishes, prices, offers | `src/data/items.json`, `categories.json`, `offers.json` |
| Arabic and English wording | `src/data/strings.json` |
| Which photo each dish uses | the `image` of each dish; files in `photos-original/` |

Everything in those files is placeholder data. While `whatsappNumber` is empty, "send order"
opens WhatsApp and asks which chat to send to, which is handy for trying it out. Put
the restaurant's number there (country code first, digits only) before anyone places a real
order. After a change, build and publish again.

## Admin form

The restaurant edits dishes, offers, photos and details at https://app.pagescms.org (set up by
`.pages.yml`). A save is a commit to `main`, which `.github/workflows/publish.yml` publishes.
Pull before changing anything here.

## Put it online

Push to `main`: GitHub builds the site and publishes it to https://hajj-hamoud.github.io (built
files only, in the `hajj-hamoud` organization). The older address,
https://mhmd-shkeir.github.io/Hajj-Hammoud/, only forwards there: it is
`scripts/old-link.html`, served from this repository's `gh-pages` branch.

If publishing on GitHub fails, publish from this computer instead. It refuses while GitHub has
saves from the admin form that this computer does not:

```powershell
npm run deploy
```

## Photos

Originals live in `photos-original/` (JPG, PNG or WebP, portrait 4:5 looks best). The admin
form uploads there, and publishing makes the light copies the site uses. After pulling new
photos, make them on this computer too:

```powershell
npm run photos
```
