# Kilim store - front-end (Phase 1 pages + Phase 2 wiring)

Plain HTML/CSS/JS. No build step. **The pages now get their data from the Phase 2 API**
(`../backend`), so open the site through the Express server:

```
http://localhost:5000
```

Opening `index.html` straight from the file system still works, but the product lists
need the API: start the backend first (`npm run dev` in the project root).

## Pages
| File | Purpose | Own CSS | Own JS |
|---|---|---|---|
| index.html | Landing page: hero, featured cards from the API, category tiles | css/landing.css | js/landing.js |
| products.html | Shop listing: search, category, price, sort (filters run on the server) | css/products.css | js/products.js |
| product.html?id=… | Product details, colour, qty, related items | css/product.css | js/product.js |
| cart.html | Cart, promo code (KILIM10), checkout form + validation, places an order | css/cart.css | js/cart.js |
| manage.html | Add / edit / delete products, and read the orders visitors placed | css/manage.css | js/manage.js |

## Shared files (every page loads these, in this order)
```html
<link rel="stylesheet" href="css/base.css">
<script src="js/api.js" defer></script>
<script src="js/common.js" defer></script>
```
- `css/base.css`: design tokens (`:root` variables), buttons, forms, product card, header/footer, dark theme.
- `js/api.js`: every `fetch()` call to the backend lives here (`window.API`). No product data is written in the JS.
- `js/common.js`: injects header/footer, cart (`Store.Cart`), the catalog loaded from the API (`Store.loadCatalog`), `Store.toast`, `Store.cardHTML`.

## Rules for adding a page
1. Copy `cart.html`, set `<body data-page="yourpage">`, keep the `#site-header` / `#site-footer` divs.
2. Put page-only styles in `css/yourpage.css`, page-only logic in `js/yourpage.js`. Do not edit other pages' files.
3. Add the page to `NAV` at the top of `common.js`.
4. Use tokens (`var(--accent)`, `var(--surface)`...), never hard-coded colours.
5. New data: add a function to `js/api.js`, then call it from the page. Never paste data into the HTML.
6. Landing page: reuse `Store.cardHTML(product)` and `.grid` to show cards.

## Style guide (Neo-Brutalism)
- 3px solid borders (`--bw`), hard shadows with NO blur (`--sh`, `--sh-sm`), square corners (radius tokens are 0).
- Flat clashing colours: `--accent` pink, `--accent-2` lime, `--accent-3` sky, `--accent-4` yellow. Text on these is always `var(--on-color)` (black).
- Headings: Archivo Black, uppercase. `h1` is automatically a rotated yellow sticker.
- Interaction: buttons lift on hover and press into their shadow on click.
- Stickers: `.badge` / `.badge--sale`. Marquee strip is built in `common.js` (edit `msg`).
- Dark theme: the block at the bottom of `base.css` only swaps tokens, so light mode is untouched.
