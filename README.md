# AK Khan Enterprises website

Live at https://akkhanenterprises.store (GitHub Pages, branch `main`).

Every page is written by a small builder. Do not edit the `.html` files by hand: change the data or the templates and build again.

    cd tools/site && npm install      (first time only)
    node tools/site/build.mjs

| What to change | Where |
| --- | --- |
| A price, a name, a text, a new product | `tools/site/data/catalog.json`, one product per line (`p` is the price in rupees, 0 = "Ask for the price") |
| The big photos, rows and texts of the home page | `tools/site/data/home.json` |
| Categories and brands | `tools/site/data/cats.json`, `tools/site/data/brands.json` |
| Old addresses that must keep working | `tools/site/data/moved.json` |
| How pages look | `tools/site/src/*.css`, `tools/site/pages.mjs`, `tools/site/product.mjs`, `tools/site/parts.mjs` |

The look: every page opens over a mirror lake under a real sky (four hours of the day; the sky photographs are CC0, from Poly Haven). `tools/site/src/lake.js` draws it, `sky.js` is the flight on the home page, `one.js` the top of a product page. `data/look.json` says how each product stands there, `data/spec.json` holds the makers' long tables in groups. Visitors who save data, ask for less movement or have an old browser get still pictures instead.

A new product: put it in `catalog.json`, make its pictures with `tools/pictures/add.py`, then its cut-out with `python tools/pictures/sky.py <slug> <photo>`, and build.

Pictures: `img/o` cut-outs for the lake, `img/k` the flight on the home page, `img/s` cards, `img/p` product pages, `img/h` big photos. Every picture carries the complete AK Khan logo in the top left corner. `python tools/pictures/add.py` makes them for a new product.

Rules of the shop: real products and the makers' own photos only, no invented reviews, stock or warranty; prices are the official rate in Pakistan plus the shop's share; orders go through WhatsApp only.

`visitors.html` is the owner's private page. It opens only with the owner's private link and PIN. Never put that link in this repository.
