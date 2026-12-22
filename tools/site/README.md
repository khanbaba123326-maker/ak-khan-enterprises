# How this website is built

Every page is written by `build.mjs` from the files in `data/`. Do not edit the HTML pages by hand, except the price.

```
cd tools/site
npm install        # first time only
npm run build      # all pages, about 3 seconds
```

## Everyday changes

- **Price:** change it in the product's own page (`<span class="price-now">`), then build. The price in the page always wins, and the build carries it to the cards, search, order page and Google data.
- **Words, specifications, photos of a product:** `data/products.json`.
- **Order of products and groups:** `data/lists.json`.
- **Headlines, films, ports, page text:** `data/copy.json` and `data/pages.json`. The one sentence on top of each range and brand page is under `say` in `copy.json`.
- **Colour of a product's page:** `data/colours.json`.
- **New product:** add it to `products.json` and `lists.json`, put its photo without background in `assets/cut/<slug>.webp` (small copy in `assets/cut/s/`), then build.

`tools/generate.py` and `tools/optimize.mjs` made the older version of the site. Running them overwrites the pages made here.

## Files

| File | What it does |
| --- | --- |
| `build.mjs` | Runs everything, writes the pages, the search list and the sitemap |
| `lib.mjs` | Reads the data and works out each product's kind, big number and prices |
| `parts.mjs` | Header, footer, cards, line-ups |
| `product.mjs` | Product pages, one scene for each kind of product |
| `pages.mjs` | Home, ranges, brands and shop pages |
| `src/` | The style and the scripts, joined into `assets/ak.css` and `assets/js/` |

## Open source used

| What | Licence |
| --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis), smooth scroll | MIT |
| [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe), photo zoom | MIT |
| [Fuse.js](https://github.com/krisk/Fuse), search that forgives spelling | Apache 2.0 |
| [esbuild](https://github.com/evanw/esbuild), used only while building | MIT |
| [Mona Sans](https://github.com/github/mona-sans), the font, cut down and renamed "AK Sans" | SIL OFL 1.1, in `assets/fonts/OFL-ak-sans.txt` |
| [Poly Haven](https://polyhaven.com/license), places seen on the recorder and camera pages | CC0 |

Product photos and films are the makers' own.
