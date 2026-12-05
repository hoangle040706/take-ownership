# Submission — Take Ownership Web Shop

## App URL

When running `npm run dev` from the repository root:

- **Storefront:** http://localhost:5173
- **Customer Order Lookup:** http://localhost:5173/orders/lookup
- **Admin Products:** http://localhost:5173/admin/products
- **Admin Orders:** http://localhost:5173/admin/orders
- **Backend API:** http://localhost:8000/api

## Implemented Extras

All items from the "Extras, if there's time" section in `docs/requirements.md` are implemented:

1. **Sort products by price or battery** (`price_asc`, `price_desc`, `battery_desc`) on the storefront.
2. **Cart persists across browser refresh** using `localStorage` (`take-ownership-cart`).
3. **Checkout phone & email validation** on both frontend and backend (10-digit phone starting with `0` and valid `name@domain.com` email).
4. **Delete product in Admin** with confirmation prompt (`DELETE /api/products/{id}` protects products referenced by orders).
5. **Update order status in Admin** (`New`, `Shipping`, `Completed`, `Cancelled`); moving an order to `Cancelled` automatically restores item stock.
6. **Customer Order Lookup** (`/orders/lookup`) by phone number.
7. **Admin Overview KPIs** on `/admin/orders`: revenue excluding cancelled orders (shipping included), total order count, and low-stock products (`stock <= 3`).
8. **Minimum battery filter** (`Pin ≥ 85%`, `Pin ≥ 90%`) on the home page so buyers can quickly narrow down devices with high battery health.

## Unfinished Items

None — all required features, success criteria, and extras are implemented and verified with `npm test`.

## Additional Setup Notes

No extra setup beyond `docs/TECH_STACK.md` is required:

```bash
npm install
npm run seed
npm run dev
```

Run the full test suite (pytest + Vitest + Playwright E2E using installed Google Chrome):

```bash
npm test
```
