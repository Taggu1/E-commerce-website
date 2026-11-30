# Kilim store - front-end (Neo-Brutalism style) (Phase 1, Part 3: extra pages)


Plain HTML/CSS/JS. No build step: open `index.html` or `products.html` in a browser (or use VS Code "Live Server").

## Pages
| File | Purpose | Own CSS | Own JS |
|---|---|---|---|
| products.html | Shop listing: search, category, price, sort | css/products.css | js/products.js |
| product.html?id=N | Product details, colour, qty, related items | css/product.css | js/product.js |
| cart.html | Cart, promo code (KILIM10), checkout form + validation | css/cart.css | js/cart.js |
| index.html | STUB. Phase 2 landing page replaces it | - | - |

## Shared files (every page loads these, in this order)
```html
<link rel="stylesheet" href="css/base.css">
<script src="js/data.js" defer></script>
<script src="js/common.js" defer></script>
```
- `css/base.css`: design tokens (`:root` variables), buttons, forms, product card, header/footer.
- `js/common.js`: injects header/footer, cart (`Store.Cart`), `Store.toast`, `Store.cardHTML`.
- `js/data.js`: all product content. Add `image:"assets/x.jpg"` to use real photos.

## Rules for adding a page
1. Copy `cart.html`, set `<body data-page="yourpage">`, keep the `#site-header` / `#site-footer` divs.
2. Put page-only styles in `css/yourpage.css`, page-only logic in `js/yourpage.js`. Do not edit other pages' files.
3. Add the page to `NAV` at the top of `common.js`.
4. Use tokens (`var(--accent)`, `var(--surface)`...), never hard-coded colours.
5. Landing page: reuse `Store.cardHTML(product)` and `.grid` to show featured products. If Figma colours differ, override tokens in the landing page's own CSS (`:root{--accent:...}`), not in base.css.

## Style guide (Neo-Brutalism)
- 3px solid borders (`--bw`), hard shadows with NO blur (`--sh`, `--sh-sm`), square corners (radius tokens are 0).
- Flat clashing colours: `--accent` pink, `--accent-2` lime, `--accent-3` sky, `--accent-4` yellow. Text on these is always `var(--on-color)` (black).
- Headings: Archivo Black, uppercase. `h1` is automatically a rotated yellow sticker.
- Interaction: buttons lift on hover and press into their shadow on click.
- Stickers: `.badge` / `.badge--sale`. Marquee strip is built in `common.js` (edit `msg`).
