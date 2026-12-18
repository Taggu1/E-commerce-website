# Kilim — Handmade Home Goods Store (Phase 2)

An e-commerce web application for handmade Egyptian home goods — kilims, stoneware, brass lighting, and woven decor — built in plain HTML/CSS/JS (Neo-Brutalism design) for Phase 1 and backed by a **Node.js + Express + MongoDB (Mongoose)** REST API in Phase 2. Every product, filter query, inventory update, and customer order is persisted in MongoDB.

---

## Team Members

> Fill in the **Main contribution** column before final submission.


| # | Full name | Student ID | Main contribution |
| --- | --- | --- | --- |
| 1 | مروان محمد علي ابراهيم السيد | 2401242828 | TODO |
| 2 | يوسف سيد حسين سعد | 2401246144 | TODO |
| 3 | محمود محمد عبد الحميد حسين | 2401243050 | TODO |
| 4 | ياسين محمد منير محمد بشرى اسماعيل | 2401243044 | TODO |
| 5 | مصطفى أحمد إبراهيم رجب | 2401245992 | TODO |
| 6 | مروان محمد قاسم محمد علي | 2401249134 | TODO |
| 7 | هشام محمد رشاد قطب علي العسال | 2401248694 | TODO |
| 8 | يوسف محمد علي عبد الجواد | 2401241115 | TODO |
| 9 | Mostafa Mohamed Kamal El-Din | 2401246079 | TODO |
| 10 | Mohab Wahid Ahmed Diab | 2401244038 | TODO |
---

## Tech Stack

- **Front-end:** HTML5, CSS3 (custom design tokens, Neo-Brutalism styling, automatic light & dark mode via `@media (prefers-color-scheme: dark)`), Vanilla JavaScript (`fetch`, `async/await`, `localStorage` for shopping cart persistence).
- **Back-end:** Node.js (v18+), Express `^4.21.2`, MongoDB with Mongoose `^8.9.5`, `dotenv` `^16.4.5`, `cors` `^2.8.5`, `nodemon` `^3.1.9` (dev).

---

## Project Structure

```text
E-commerce-website/
├── backend/
│   ├── models/
│   │   ├── Product.js       # Main collection schema (products)
│   │   └── Order.js         # Second collection schema (visitor orders)
│   ├── .env.example         # Example environment variables (no secrets)
│   ├── data.js              # 12 realistic seed products
│   ├── package.json         # Backend dependencies & scripts (seed, dev, start)
│   ├── seed.js              # Database seeder (npm run seed)
│   └── server.js            # Express server: REST API + static frontend
├── frontend/
│   ├── css/
│   │   ├── base.css         # Shared tokens, components, header/footer, dark theme
│   │   ├── landing.css      # Landing page styles
│   │   ├── products.css     # Shop listing & filter sidebar styles
│   │   ├── product.css      # Product details gallery & options styles
│   │   ├── cart.css         # Cart & checkout form styles
│   │   └── manage.css       # Admin CRUD & orders table styles
│   ├── js/
│   │   ├── api.js           # Shared fetch wrapper (window.API)
│   │   ├── common.js        # Shared header/footer, cart, card markup, toasts
│   │   ├── landing.js       # Landing page API wiring
│   │   ├── products.js      # Listing page filters & sorting via API
│   │   ├── product.js       # Details page & related products via API
│   │   ├── cart.js          # Cart totals, promo code, checkout POST /api/orders
│   │   └── manage.js        # Product CRUD & visitor orders list
│   ├── index.html           # Landing page
│   ├── products.html        # Shop listing page
│   ├── product.html         # Product details page (?id=...)
│   ├── cart.html            # Shopping cart & checkout page
│   ├── manage.html          # Manage products & view orders
│   └── README.md
├── docs/
│   └── screenshots/         # Light & dark mode screenshots
├── .gitignore               # Ignores node_modules/, .env, logs
├── package.json             # Optional root helper scripts forwarding to backend/
└── README.md
```

---

## How to Run

### Prerequisites

1. **Node.js 18+** — [https://nodejs.org](https://nodejs.org)
2. **MongoDB** (choose one):
   - **Local (MongoDB Community Server):** [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) — start the service so it listens on `mongodb://127.0.0.1:27017`.
     - Windows: tick *"Install MongoDB as a Service"* during setup.
     - macOS: `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`
     - Ubuntu: `sudo systemctl start mongod`
   - **Cloud (MongoDB Atlas):** Create a free cluster, copy the connection string, add `/kilim` before the `?` query string, and set it as `MONGO_URI` in `backend/.env`.

### Environment Variables

Copy `backend/.env.example` to `backend/.env` if you want custom values (the server falls back to the defaults below if `.env` is omitted):

| Variable | Default / Example | Description |
|----------|-------------------|-------------|
| `PORT` | `5000` | Port for Express API & static frontend |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/kilim` | MongoDB connection string (`MONGODB_URI` is also accepted) |

> **Security:** `.env` and `node_modules/` are listed in `.gitignore`. Never commit `.env` or database credentials.

### Install, Seed & Start

```bash
cd backend
npm install
npm run seed
npm run dev
```

*(You can also run `npm install`, `npm run seed`, and `npm run dev` from the repository root via the helper `package.json`, or run `npm start` inside `backend/` without `nodemon`.)*

Open **[http://localhost:5000](http://localhost:5000)** in your browser. Express serves both the frontend pages and `/api` from the same origin (CORS is also enabled for Live Server).

---

## API Routes

Base URL: `http://localhost:5000/api`  
All error responses return JSON with `{ "error": "..." }` (plus `"errors": [...]` when field-level details are available).

| Method | Path | Description | Query Params / Request Body | Status Codes |
|--------|------|-------------|-----------------------------|--------------|
| `GET` | `/api/products` | List all products with combinable filters & sorting | Query: `category`, `search`, `minPrice`, `maxPrice`, `featured=true`, `sort=price-asc\|price-desc\|rating\|name\|featured`, `limit` | `200`, `500` |
| `GET` | `/api/products/:id` | Get a single product by ID | Param: `id` (MongoDB ObjectId) | `200`, `400`, `404`, `500` |
| `POST` | `/api/products` | Create a new product | Body: `name`*, `category`*, `price`*, `oldPrice`, `stock`, `rating`, `reviews`, `blurb`, `details`, `colors`, `image`, `hue`, `shape`, `featured` | `201`, `400`, `500` |
| `PUT` | `/api/products/:id` | Update an existing product (`runValidators: true`) | Param: `id`; Body: any product fields to update | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/products/:id` | Delete a product by ID | Param: `id` | `200`, `400`, `404`, `500` |
| `GET` | `/api/categories` | List distinct categories with product counts | — | `200`, `500` |
| `GET` | `/api/orders` | List visitor orders (newest first) | Query: `status`, `limit` (default `50`) | `200`, `500` |
| `POST` | `/api/orders` | Place a new order (server computes totals & decrements stock) | Body: `customerName`*, `phone`*, `address`*, `city`*, `items`*, `notes`, `payment`, `promoCode` | `201`, `400`, `404`, `500` |
| `GET` | `/api/health` | Check API and MongoDB connection status | — | `200` |
| `ALL` | `/api/*` | Fallback for unknown API endpoints | — | `404` |

### Example Request & Response

**Request:**

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Terracotta Water Jug",
    "category": "Kitchen",
    "price": 340,
    "stock": 12,
    "colors": ["Terracotta", "Sand"],
    "shape": "vase",
    "hue": 22,
    "featured": true
  }'
```

**Response (`201 Created`):**

```json
{
  "message": "Product created",
  "product": {
    "_id": "6758a1b2c3d4e5f678901234",
    "name": "Terracotta Water Jug",
    "category": "Kitchen",
    "price": 340,
    "oldPrice": null,
    "rating": 0,
    "reviews": 0,
    "stock": 12,
    "blurb": "",
    "details": [],
    "colors": ["Terracotta", "Sand"],
    "image": "",
    "hue": 22,
    "shape": "vase",
    "featured": true,
    "createdAt": "2026-12-10T00:00:00.000Z",
    "updatedAt": "2026-12-10T00:00:00.000Z"
  }
}
```

---

## Data Models

### 1. `Product` (`products` collection — Main Collection)

Defined in `backend/models/Product.js` with `{ timestamps: true }`:

| Field | Type | Required | Validation / Default |
|-------|------|----------|----------------------|
| `name` | `String` | Yes | `trim: true`, `maxlength: 120` |
| `category` | `String` | Yes | `trim: true`, `index: true` |
| `price` | `Number` | Yes | `min: 0` |
| `oldPrice` | `Number` | No | `default: null`, `min: 0` |
| `rating` | `Number` | No | `default: 0`, `min: 0`, `max: 5` |
| `reviews` | `Number` | No | `default: 0`, `min: 0` |
| `stock` | `Number` | No | `default: 0`, `min: 0` |
| `blurb` | `String` | No | `default: ""`, `trim: true`, `maxlength: 400` |
| `details` | `[String]` | No | `default: []` |
| `colors` | `[String]` | No | `default: []` |
| `image` | `String` | No | `default: ""`, `trim: true` |
| `hue` | `Number` | No | `default: 210`, `min: 0`, `max: 360` |
| `shape` | `String` | No | `enum: ['stripes', 'bowl', 'board', 'lamp', 'candle', 'vase', 'grid', 'basket']`, `default: 'bowl'` |
| `featured` | `Boolean` | No | `default: false` |

### 2. `Order` (`orders` collection — Second Collection)

Defined in `backend/models/Order.js` with `{ timestamps: true }`:

| Field | Type | Required | Validation / Default |
|-------|------|----------|----------------------|
| `orderNumber` | `String` | Yes | `unique: true` (generated server-side, e.g. `K-12345678`) |
| `customerName` | `String` | Yes | `trim: true` |
| `phone` | `String` | Yes | `trim: true`, regex `/^01[0125]\d{8}$/` |
| `address` | `String` | Yes | `trim: true` |
| `city` | `String` | Yes | `trim: true` |
| `notes` | `String` | No | `default: ""`, `trim: true` |
| `payment` | `String` | No | `enum: ['cod', 'card']`, `default: 'cod'` |
| `items` | `[OrderItem]` | Yes | Non-empty array of `{ product (ObjectId ref Product)*, name*, color, price*, qty* (min 1) }` |
| `subtotal` | `Number` | Yes | `min: 0` (calculated on server) |
| `discount` | `Number` | No | `default: 0`, `min: 0` (calculated on server) |
| `shipping` | `Number` | No | `default: 0`, `min: 0` (calculated on server) |
| `total` | `Number` | Yes | `min: 0` (calculated on server) |
| `promoCode` | `String` | No | `default: ""` (`KILIM10` = 10% off) |
| `status` | `String` | No | `enum: ['new', 'confirmed', 'shipped', 'delivered', 'cancelled']`, `default: 'new'` |

---

## Screenshots (Light & Dark Mode)

Dark mode automatically follows the browser/OS `prefers-color-scheme: dark` setting. To capture or verify dark mode screenshots in Chrome DevTools: open **DevTools → Command Menu (`Ctrl+Shift+P` / `Cmd+Shift+P`) → type `Rendering` → set "Emulate CSS media feature prefers-color-scheme" to `dark`**.

| Page | Light Mode | Dark Mode |
|------|------------|-----------|
| Landing (`index.html`) | ![Landing light](docs/screenshots/01-landing-light.png) | ![Landing dark](docs/screenshots/02-landing-dark.png) |
| Shop Listing (`products.html`) | ![Products light](docs/screenshots/03-products-light.png) | ![Products dark](docs/screenshots/04-products-dark.png) |
| Product Details (`product.html`) | ![Product details light](docs/screenshots/05-product-light.png) | ![Product details dark](docs/screenshots/06-product-dark.png) |
| Cart & Checkout (`cart.html`) | ![Cart light](docs/screenshots/07-cart-light.png) | ![Cart dark](docs/screenshots/09-cart-dark.png) |
| Order Confirmation (`cart.html`) | ![Order placed light](docs/screenshots/08-cart-done-light.png) | ![Order placed dark](docs/screenshots/12-cart-done-dark.png) |
| Manage Products & Orders (`manage.html`) | ![Manage light](docs/screenshots/10-manage-light.png) | ![Manage dark](docs/screenshots/11-manage-dark.png) |

### Screenshots to Take / Refresh

Save all screenshots inside `docs/screenshots/`:

1. `01-landing-light.png` & `02-landing-dark.png` — Landing page showing hero, featured products, and categories.
2. `03-products-light.png` & `04-products-dark.png` — Shop listing page with filters and product grid.
3. `05-product-light.png` & `06-product-dark.png` — Product details page with gallery, options, and related items.
4. `07-cart-light.png` & `09-cart-dark.png` — Cart page with items and checkout form.
5. `08-cart-done-light.png` & `12-cart-done-dark.png` — Order confirmation banner after submitting checkout.
6. `10-manage-light.png` & `11-manage-dark.png` — Manage page with product form, products table, and visitor orders table.
