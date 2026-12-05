# Requirements Document: Take Ownership Web Shop

## Intent Check Summary

| Aspect | Assessment |
|--------|------------|
| **User Request** | Build a web shop for Take Ownership - a refurbished device store |
| **Request Type** | New Project (Greenfield) |
| **Scope Estimate** | System-wide (full-stack web application) |
| **Complexity Estimate** | Moderate |
| **Detail Level** | Lean (per user request - 90-minute constraint) |

## Project Overview

Take Ownership sells refurbished laptops, phones, and tablets. The web shop enables customers to browse and purchase devices while the owner manages products and orders through an admin interface.

**Users**: Customers and one shop owner (same computer, no authentication required)

---

## Functional Requirements

### Store (Customer-Facing)

#### FR-01: Home Page
- Display grid of all products with: photo, name, price, condition grade badge, battery percentage (as number)
- Search by product name (case-insensitive)
- Filter by category (Laptop, Phone, Tablet, Accessory)
- Filter by grade (A, B, C, Parts)
- Show "Sold out" for zero-stock items

#### FR-02: Product Detail Page
- Display: photo, description, price, condition grade with meaning, battery bar, stock count
- Quantity picker and "Add to Cart" button
- Block adding sold-out items or quantities exceeding stock

#### FR-03: Shopping Cart
- Header always shows cart item count (total units)
- Cart page: list items with quantity controls, remove option
- Display subtotal, shipping fee, and total
- Shipping: free if subtotal ≥ 500,000 VND, else 30,000 VND

#### FR-04: Checkout
- Form fields: name, phone, email, address (all required)
- Validation: empty fields show errors, prevent order creation
- On success: show confirmation page with order code and total

### Admin (Owner-Facing)

#### FR-05: Product Management
- Table view: products with grade and battery
- Add new product (photo optional, can use existing images from seed/images/)
- Edit existing product (including grade and battery)

#### FR-06: Order Management
- Table view: orders sorted newest first
- Display: order code, customer info, total, status
- Status values: New, Shipping, Completed, Cancelled

---

## Data Models

### Product
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier (e.g., "d01") |
| name | string | Product name (Vietnamese) |
| category | enum | laptop, dien-thoai, may-tinh-bang, phu-kien |
| grade | enum | A, B, C, Parts |
| battery | int/null | 0-100 for devices, null for accessories |
| price | int | VND (integer) |
| stock | int | Available quantity |
| description | string | Product description (Vietnamese) |
| image | string | Path relative to seed/ |

### Order
| Field | Type | Notes |
|-------|------|-------|
| order_code | string | Unique identifier |
| customer_name | string | Required |
| customer_phone | string | Required |
| customer_email | string | Required |
| customer_address | string | Required |
| lines | array | Product ID, quantity, unit price |
| shipping_fee | int | Calculated based on subtotal |
| total | int | Subtotal + shipping |
| status | enum | New, Shipping, Completed, Cancelled |
| created_at | datetime | Order timestamp |

---

## Business Rules

### BR-01: Condition Grades
| Grade | Meaning | Badge Color |
|-------|---------|-------------|
| A | Like new (Như mới) | Primary (Sea Green) |
| B | Light wear (Trầy nhẹ) | Secondary (Marigold) |
| C | Visible wear (Trầy rõ) | Tertiary (Coral) |
| Parts | For parts (Lấy linh kiện) | Highlight (Raspberry) |

### BR-02: Battery
- Required for Laptops, Phones, Tablets (integer 0-100)
- Not applicable (null) for Accessories

### BR-03: Money
- Currency: Vietnamese Dong (VND)
- Display format: `190.000 ₫`
- Shipping: Free for subtotal ≥ 500,000 VND, else 30,000 VND
- Total = Subtotal + Shipping

### BR-04: Stock
- Sold-out items (stock = 0) cannot be added to cart
- Quantities exceeding stock cannot be ordered
- Placing an order decrements stock for each product

---

## Non-Functional Requirements

### NFR-01: Technology Stack
- **Frontend**: Node.js 22.12+, TypeScript, React, Vite (in `frontend/`)
- **Backend**: Python 3.12, FastAPI, SQLAlchemy Core (in `backend/`)
- **Database**: SQLite (single file, seeded from `seed/seed-products.json`)
- **Tests**: Vitest (frontend), pytest (backend), Playwright (e2e)

### NFR-02: Local Execution
- Runs locally with `npm run dev`
- No internet required (except Google Fonts)
- Data persists across refreshes and restarts

### NFR-03: Commands
- `npm install`: Install all dependencies
- `npm run dev`: Start backend and frontend together
- `npm run seed`: Reset database to sample data, delete all orders
- `npm test`: Run all tests, fail if any fails

### NFR-04: Testing
- Frontend unit tests with Vitest
- Backend unit tests with pytest (must include shipping and stock tests)
- One e2e test: placing an order (Playwright, uses installed Chrome)
- Tests use separate database

### NFR-05: Brand Compliance
- Follow brand guidelines in `docs/BRAND.md`
- Fonts: Instrument Sans (body), Instrument Serif (accent), JetBrains Mono (code/numbers)
- Colors: Sea Green primary, Marigold secondary, Coral tertiary
- Light mode: background `#F0F4F5`, white cards with rounded corners

---

## Constraints

### Out of Scope
- User authentication
- Online payment
- Discount codes
- Serial numbers per device
- Image upload
- Email notifications
- Dark mode
- Mobile-first layout
- Deployment

### Sample Data
- 10 products in `seed/seed-products.json`
- Product names and descriptions in Vietnamese
- Interface labels may be English or Vietnamese
- Photos in `seed/images/` (read-only)

---

## Success Criteria

1. `npm install` + `npm run dev` starts the app, home page shows all 10 devices with correct photo, price, grade, and battery
2. Search by name, filter by category, filter by grade work correctly
3. End-to-end purchase: add to cart → change quantity → place order → see order code; stock decreases and order appears in admin
4. Shipping and total follow business rules; sold-out and over-stock items cannot be purchased
5. Owner can add and edit products including grade and battery; changes reflect in store immediately
6. All changes persist across restart; `npm run seed` restores sample data
7. `npm test` passes with shipping and stock tests; no browser console errors
8. Interface follows brand guidelines

---

## Scope Decision

**In Scope (Required)**:
- Store: Home, Product detail, Cart, Checkout, Confirmation
- Admin: Products management, Orders management
- All business rules and constraints documented above

**Out of Scope (Extras - deferred)**:
- Sort products by price or battery
- Cart persistence across browser refresh
- Phone/email validation
- Delete product
- Change order status
- Order lookup by phone
- Admin overview/dashboard
