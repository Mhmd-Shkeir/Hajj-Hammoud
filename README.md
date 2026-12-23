# Restaurant menu: two design samples

A front-end only menu with a cart. Orders are sent as a pre-filled WhatsApp message.
No server, no database, no subscription.

## Run it

```powershell
npm run dev
```

Then open the address it prints. `#/a` is Design A, `#/b` is Design B.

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
opens WhatsApp and asks which chat to send to, which is handy for showing the samples. Put
the restaurant's number there (country code first, digits only) before anyone places a real
order. After a change, build and publish again.

## Admin form

The restaurant edits dishes, offers, photos and details at https://app.pagescms.org (set up by
`.pages.yml`). A save is a commit to `main`, which `.github/workflows/publish.yml` publishes.
Pull before changing anything here.

## Put it online

The site is served by GitHub Pages at https://hajj-hamoud.github.io (built files only, in the
`hajj-hamoud` organization). The source stays in this repository, whose `gh-pages` branch also
serves a copy at https://mhmd-shkeir.github.io/Hajj-Hammoud/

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

## Once the owner picks a design

Delete the other `src/themes/Menu*.tsx` and `src/styles/design-*.css`, and the chooser in
`src/App.tsx`.
