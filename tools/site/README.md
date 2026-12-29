# The website of AK Khan Enterprises

Everything is built from the data in `data/` into plain pages.

    cd tools/site && npm install
    node build.mjs                 all pages
    node build.mjs slug,slug       only these products (and all shared pages)

- `data/catalog.json` products and rates, `data/titles.json` short plain kinds, `data/spec.json` data sheets
- `data/shots.json` the pictures of every product: `c` cut-outs for the stage, `p` photos, `k` colours
- `data/stories.json` the pages that are told picture by picture
- `data/head.json` the product in the head of a category, brand or help page; `data/home.json` the home page
- `worlds.mjs` which place stands behind a product, and behind every quality of it
- `tour.mjs` + `src/tour.js` the page of a product: the camera flies up to its parts, photographs, films, a television in its true size, what belongs to it
- `has.mjs` "What it has / What it needs", read out of the product's own data
- `kinds.mjs` the categories on the home page; `home.mjs` + `src/flight.js` + `src/reel.js` the flight on the home page
- `data/made.json` pictures and films the maker took with this very product, in the order of a story: `i` picture (`img/v`), `v` film (`img/r`, `-m` upright), `t` small one in a pair, `L` one place through several lenses, `si`/`sv` the screen of a drone shown whole (last number = width : height)
- `src/motion.css` soft movement of the whole site (made by somebody else for the owner, commit 68ac6fa0, taken over unchanged)
- `src/scene.js` films that move with the scroll (`img/move/<name>.bin`, `-m` = upright)
- `data/hd.json` sizes of the HD pictures, `data/roi.json` where the camera looks closely, `data/photos.json` the makers' photographs, `data/clips.json` their films, `data/screens.json` where the picture is on a television
- `img/hd` HD cut-outs (`-m` for phones), `img/q` other views and colours, `img/t` small ones, `img/v` photographs, `img/r` short films, `img/e` places (`img/e/s` small ones for cards), `img/y` films and pictures of the stories and of the home page, `img/s` pictures for shared links
- address of a place inside a style attribute: always from the root (`/img/e/s/..`), browsers do not agree on relative ones there

## The owner's control page

`control.html` writes one file, `assets/live.json`: `p` rates (`r`), out of stock (`o`), hidden (`h`); `n` new products; `say` the notice.
Every page reads it on every visit (`src/live.js`). Before building, take the newest one from the published branch:

    git fetch origin main && git show origin/main:assets/live.json > assets/live.json

The builder uses the owner's rates from this file. Never overwrite it with an older one.
