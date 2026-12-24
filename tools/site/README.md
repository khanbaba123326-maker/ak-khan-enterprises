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
- **The six films on top of the home page:** the list `WORLD` in `pages.mjs` (product, words, film). The films are in `assets/film/hero/`: `<name>.mp4` for wide screens, `<name>-m.mp4` for upright ones, `<name>.jpg` is the first moment and `<name>-s.jpg` the best one, shown to people who asked for no motion. They were made from the brands' own photos and films with the scripts in `Downloads/motion-kit/projects/hero-films` on the shop's computer.
- **Counting visitors:** put the website number from [Umami](https://umami.is) in `data/shop.json` and build. Empty means nothing is counted. The owner opens `visitors.html#us/<share code>` (or `eu/`) once on their own phone and chooses a PIN of 4 to 8 numbers. After that `visitors.html` asks for the PIN; anyone else sees a closed page. The share code is kept locked with the PIN on that phone only. Both are private: never write them in this repository.
- **Colour of a product's page:** `data/colours.json`.
- **Photos:** only real photos of the exact product, five or more for each. No drawings, see-through pictures, other models, torn cut-outs or advert boxes. A plain photo stands on the shop's light ground `#f5f5f7`; a part that is cut off goes right to the edge of the picture. After adding or changing photos run `python tools/site/edges.py` (needs Pillow and numpy), then build: it lists the photos that fill their frame.
- **Studio pictures (every product with the shop's sign on the wall):** `assets/studio/` holds the upright tile (`<slug>.webp`, small copy in `s/`), the wide picture (`w/`, small copy in `wm/`), the broad card (`b/`) and the picture WhatsApp shows with a link (`og/`). The product in them is the real photo without its background; the room and the raised AK Khan sign were built in Blender. The scripts and the seven rooms are in `Downloads/motion-kit/projects/studio-pictures` on the shop's computer. `data/studio.json` holds the wall colours that run on under the words.
- **The same photo in two shapes:** `data/same.json` (wide copy -> square copy), so the gallery shows it once. **Photos that are never shown:** `data/hide.json`.
- **New product:** add it to `products.json` and `lists.json`, put its photo without background in `assets/cut/<slug>.webp` (small copy in `assets/cut/s/`), make its studio pictures, then build.

`tools/generate.py` and `tools/optimize.mjs` made the older version of the site. Running them overwrites the pages made here.

## Files

| File | What it does |
| --- | --- |
| `build.mjs` | Runs everything, writes the pages, the search list and the sitemap |
| `lib.mjs` | Reads the data and works out each product's kind, big number and prices |
| `parts.mjs` | Header, footer, cards, line-ups |
| `product.mjs` | Product pages, one scene for each kind of product |
| `pages.mjs` | Home, ranges, brands and shop pages |
| `visitors.mjs` | The owner's page with the visitor numbers |
| `src/` | The style and the scripts, joined into `assets/ak.css` and `assets/js/` |
| `edges.py` | Finds the photos that fill their frame, run after changing photos |
| `src/first.js` | Written into the head of every page: the photo a visitor presses flies into its product's page and back into the list |

## Open source used

| What | Licence |
| --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis), smooth scroll | MIT |
| [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe), photo zoom | MIT |
| [Fuse.js](https://github.com/krisk/Fuse), search that forgives spelling | Apache 2.0 |
| [esbuild](https://github.com/evanw/esbuild), used only while building | MIT |
| [Courtyard Night](https://polyhaven.com/a/courtyard_night) by Poly Haven, the real courtyard in the camera film | CC0 |
| [Mona Sans](https://github.com/github/mona-sans), the font, cut down and renamed "AK Sans" | SIL OFL 1.1, in `assets/fonts/OFL-ak-sans.txt` |
| [Poly Haven](https://polyhaven.com/license), places seen on the recorder and camera pages | CC0 |

Product photos and films are the makers' own.
