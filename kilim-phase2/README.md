# Kilim - handmade home goods store (Phase 2)

A small e-commerce site for handmade Egyptian home goods: kilims, stoneware, brass lights and
baskets. Phase 1 built the pages in plain HTML/CSS/JS; **Phase 2 adds a Node.js + Express +
MongoDB back-end and connects every page to it**, so the products, the changes you make and the
orders visitors place are all saved in the database and survive a restart.

## Team members

> **Fill this table in before submitting.** Replace the names, student IDs and contributions
> with your real ones (same team as Phase 1). The marker checks that every member has a main
> contribution they can explain.

| Full name | Student ID | Main contribution |
|---|---|---|
| TODO - name | TODO - ID | Phase 2 back-end: models, `server.js` routes, `seed.js` |
| TODO - name | TODO - ID | Front-end wiring: `api.js`, landing + listing + details pages |
| TODO - name | TODO - ID | Manage page (add/edit/delete), README, screenshots, testing |

## Tech stack

**Front-end:** HTML5, CSS3 (custom properties, no framework, Neo-Brutalism design), vanilla
JavaScript (ES2017+, `fetch`, `async/await`), `localStorage` for the cart.

**Back-end:** Node.js, Express 4, MongoDB with Mongoose 8, `dotenv` for configuration,
`cors` for the Live Server case, `nodemon` for development.

## What you need to install

1. **Node.js 18 or newer** - https://nodejs.org (the LTS installer is fine).
2. **MongoDB Community Server** - https://www.mongodb.com/try/download/community
   - **Windows:** run the installer, keep "Install MongoDB as a Service" ticked, so it starts
     with the computer. It listens on `mongodb://127.0.0.1:27017`.
   - **macOS (Homebrew):** `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`
   - **Ubuntu:** follow the official "Install MongoDB Community Edition on Ubuntu" steps, then
     `sudo systemctl start mongod`.
   - **No local install?** Create a free cluster on MongoDB Atlas, copy its connection string and
     put it in `backend/.env` as `MONGODB_URI` (add `/kilim` before the `?` to name the database).

## How to run

```bash
# from the project root (the folder that holds backend/ and frontend/)
npm install        # installs the backend dependencies too
npm run seed       # fills the products collection with 12 products
npm run dev        # starts the server on http://localhost:5000
```

Then open **http://localhost:5000** - Express serves the front-end pages and the API together,
so nothing else is needed.

`npm start` runs the same server without the file watcher.

### Environment variables

Copy `backend/.env.example` to `backend/.env` if you need to change anything:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/kilim
```

Both have defaults in the code, so the project runs without a `.env` file on a normal local
MongoDB install. `.env` is in `.gitignore`: **never commit it.**

## Project structure

```
kilim-phase2/
├── backend/
│   ├── server.js          Express app: static front-end + all API routes
│   ├── models/
│   │   ├── Product.js     main collection (what the shop shows)
│   │   └── Order.js       second collection (a visitor creates one)
│   ├── data.js            the 12 products used by the seed
│   ├── seed.js            npm run seed
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html         landing page (featured cards from the API)
│   ├── products.html      listing + search / category / price / sort
│   ├── product.html       details page, one product
│   ├── cart.html          cart + checkout (creates an order)
│   ├── manage.html        add / edit / delete products, read the orders
│   ├── css/               base.css (tokens, dark theme) + one file per page
│   └── js/                api.js (all fetches), common.js, one file per page
├── docs/screenshots/      light and dark screenshots of the main pages
└── README.md
```

## Database

Two collections, both defined with Mongoose:

**`products`** (main, 12 seeded documents): `name`*, `category`*, `price`*, `oldPrice`,
`rating`, `reviews`, `stock`, `blurb`, `details[]`, `colors[]`, `image`, `hue`, `shape`,
`featured`, plus `createdAt` / `updatedAt`. `*` = required.

**`orders`** (second collection, created by the visitor at checkout): `orderNumber`*,
`customerName`*, `phone`* (11-digit Egyptian mobile), `address`*, `city`*, `notes`,
`payment` (`cod` / `card`), `items[]`* (product, name, colour, price, qty), `subtotal`*,
`discount`, `shipping`, `total`*, `promoCode`, `status`, plus timestamps. `*` = required.

The server recalculates the totals from the prices in the database, so a client cannot send
its own total. Placing an order also takes the items out of stock.

## API routes

Base URL: `http://localhost:5000/api`

| Method | Route | What it does |
|---|---|---|
| GET | `/api/products` | All products. Filters: `?category=Kitchen`, `?search=rug`, `?minPrice=`, `?maxPrice=`, `?featured=true`, `?sort=price-asc\|price-desc\|rating\|name\|featured`, `?limit=6` |
| GET | `/api/products/:id` | One product. `400` for a malformed id, `404` if it does not exist |
| POST | `/api/products` | Add a product. `400` if `name`, `category` or `price` is missing or invalid |
| PUT | `/api/products/:id` | Edit a product (partial update). `400` / `404` as above |
| DELETE | `/api/products/:id` | Delete a product. `400` / `404` as above |
| GET | `/api/categories` | The categories with how many products each has (used by the filter chips) |
| GET | `/api/orders` | All orders, newest first. `?status=new`, `?limit=10` |
| POST | `/api/orders` | Place an order. `400` if a field is missing, the phone is malformed, an item has no valid `productId` or there is not enough stock; `404` if a product in the order does not exist |
| GET | `/api/health` | `{ ok: true, db: "connected" }` - quick check that the API and the database are up |

Example:

```bash
curl "http://localhost:5000/api/products?category=Kitchen&sort=price-asc"
curl -X POST http://localhost:5000/api/orders -H "Content-Type: application/json" \
  -d '{"customerName":"Mona","phone":"01012345678","address":"12 El Horreya St, Sidi Gaber",
       "city":"Alexandria","items":[{"productId":"<a product _id>","qty":2}]}'
```

## How the pages use the API

| Page | What it calls |
|---|---|
| `index.html` | `GET /api/products?featured=true&limit=6`, `GET /api/products` (count), `GET /api/categories` |
| `products.html` | `GET /api/categories` for the chips, then `GET /api/products?category=&search=&maxPrice=&sort=` on every filter change |
| `product.html` | `GET /api/products/:id`, plus `GET /api/products?category=…` for the related items |
| `cart.html` | `POST /api/orders` at checkout, and the product list for the cart lines |
| `manage.html` | `GET /api/products`, `POST`, `PUT`, `DELETE /api/products/:id`, `GET /api/orders` |

No product data is written in the HTML or the JavaScript any more: every list on every page
comes from the API.

## Screenshots

Light and dark (the dark theme follows the operating system setting).

| Page | Light | Dark |
|---|---|---|
| Landing | ![landing, light](docs/screenshots/01-landing-light.png) | ![landing, dark](docs/screenshots/02-landing-dark.png) |
| Shop listing | ![listing, light](docs/screenshots/03-products-light.png) | ![listing, dark](docs/screenshots/04-products-dark.png) |
| Product details | ![details, light](docs/screenshots/05-product-light.png) | ![details, dark](docs/screenshots/06-product-dark.png) |
| Cart + checkout | ![cart, light](docs/screenshots/07-cart-light.png) | ![cart, dark](docs/screenshots/09-cart-dark.png) |
| Manage products | ![manage, light](docs/screenshots/10-manage-light.png) | ![manage, dark](docs/screenshots/11-manage-dark.png) |
| Order placed | ![order placed](docs/screenshots/08-cart-done-light.png) | |

## Before you submit

- `npm install`, `npm run seed`, `npm run dev` from a clean clone, and click through the five pages.
- `node_modules/` and `.env` are in `.gitignore` - check with `git status` that they are not staged.
- Open the GitHub link in a private window to confirm the repository is public.
- The last commit before **16 December 2026, 10:00 PM** is the one that gets graded.
