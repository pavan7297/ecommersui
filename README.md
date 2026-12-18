# Vibhava Foods — Storefront & Admin UI

Angular 22 single-page app for the Spring Boot food-commerce backend in `../host`.

- Storefront: home, shop, product detail, cart, guest or signed-in checkout, account, auth
- Admin studio: dashboard, orders, products, categories, banners, kitchen team
- Standalone components, signals, new `@if` / `@for` control flow, Tailwind CSS v4

## Prerequisites

- Node.js 20+ and npm
- The backend running at `http://localhost:2367` (its CORS config allows `http://localhost:4200`)

## Run

```bash
npm install
npm start
```

Open http://localhost:4200. To point at another backend, edit `src/app/core/api.config.ts`.

```bash
npm run build   # production build into dist/ui
npm test        # Vitest unit tests
```

## Admin

Sign in at `/auth` with the backend's seeded admin account (`admin` / `admin123` by default; the backend
prompts for a password change). Admins can open `/admin` from the account menu or go there directly.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home — banners, categories, featured products |
| `/shop` | Catalogue with search, category filters, sorting |
| `/product/:id` | Product detail, reviews, related items |
| `/cart` | Basket and totals |
| `/checkout` | Delivery details + order placement |
| `/auth` | Sign in / sign up |
| `/account` | Profile, order history, password change (auth required) |
| `/admin` | Dashboard (admin only) |
| `/admin/orders` | Order list and status updates |
| `/admin/products` | Create / edit products with inventory counts |
| `/admin/categories` | Create / delete categories and subcategories |
| `/admin/banners` | Homepage banner CRUD |
| `/admin/team` | Operations team contact cards |

## Notes

- Cart and session live in `localStorage`; the auth interceptor attaches the bearer token.
- Checkout works for guests because `POST /api/orders` is public, and requires name, email, phone and address.
- Shipping is ₹49, free at ₹499. Prices are formatted as INR (`en-IN`).
- Products carry an inventory count: 0 units means automatically sold out; orders check stock first and reduce the count by the quantity ordered.
- No team API exists; the admin team page is informational.
- Product and banner images fall back to curated remote images when the API returns none or an image fails.
