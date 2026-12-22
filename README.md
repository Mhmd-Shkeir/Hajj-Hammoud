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
| Categories, dishes, prices, offers | `src/data/menu.json` |
| Arabic and English wording | `src/data/strings.json` |
| Which photo each dish uses | `src/data/photos.json` and `public/images/` |

Everything in those files is placeholder data. While `whatsappNumber` is empty, "send order"
opens WhatsApp and asks which chat to send to, which is handy for showing the samples. Put
the restaurant's number there (country code first, digits only) before anyone places a real
order. After a change, build and publish again.

## Put it online

The site is served by GitHub Pages at https://hajj-hamoud.github.io (built files only, in the
`hajj-hamoud` organization). The source stays in this repository, whose `gh-pages` branch also
serves a copy at https://mhmd-shkeir.github.io/Hajj-Hammoud/

```powershell
npm run deploy
```

## Photos

Put each original photo (JPG, PNG or WebP, portrait 4:5) in `photos-original/`, then list
it in `src/data/photos.json` as `images/<name>.webp`. Run this to make the light copies
the site uses, so it stays fast on slow phone connections:

```powershell
node scripts/make-photos.mjs
```

## Once the owner picks a design

Delete the other `src/themes/Menu*.tsx` and `src/styles/design-*.css`, and the chooser in
`src/App.tsx`.
