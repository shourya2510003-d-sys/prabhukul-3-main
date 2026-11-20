# PRABHUKUL SMART OFFERS ENGINE — PROJECT AUDIT
**Date:** 2026-11-20  
**Project:** Prabhukul Ecommerce (`prabhukul-3-main`)  
**Scope:** Complete Audit for Task 01 (Pre-requisite Gate)

---

## 1. Confirmed Architecture & Technology Stack

Through direct repository inspection, the actual running stack was verified:

| Layer | Component | Confirmed Version | Location / Details |
|---|---|---|---|
| **Frontend** | React | `19.2.7` | `package.json` |
| **Bundler & Dev Server** | Vite | `8.1.1` (`@vitejs/plugin-react` `6.0.3`) | Root `vite.config.js` |
| **Routing** | React Router DOM | `7.18.1` | `src/routes/index.jsx` |
| **Styling** | Tailwind CSS | `3.4.19` + Autoprefixer `10.5.2` | `tailwind.config.js`, `src/index.css` |
| **Animations & UI** | Framer Motion | `12.42.2` | `package.json` |
| **Icons** | Lucide React | `1.24.0` | Used across storefront & admin |
| **Client Persistence** | LocalStorage + IndexedDB + Firebase Firestore | Firebase `12.19.0` | `src/services/db.js`, `src/services/firebase.js` |
| **Backend API** | Express REST API | `5.2.1` with TypeScript `5.9.3` & `ts-node` `10.9.2` | `backend/index.ts` |
| **Database ORM** | Prisma Client & CLI | `5.22.0` | `backend/prisma/schema.prisma` |
| **Database Engine** | PostgreSQL (Neon Cloud) | PostgreSQL 16 (AWS US-East-2 Neon Pooler) | Verified live connection via Prisma db pull |
| **Serverless API Routes** | Vercel Serverless Functions | Node.js Serverless | `api/shiprocket.js`, `api/enquiry-notify.js` |
| **Payment Gateway** | Razorpay SDK & Webhooks | Client script `checkout.razorpay.com/v1/checkout.js` + Backend API | Live key `rzp_live_RIdNwsYNgS2HCa` |
| **Logistics** | Shiprocket API | REST API | Adhoc order dispatch in `api/shiprocket.js` and `backend/index.ts` |

---

## 2. Existing Reusable Components & UI Patterns

1. **Storefront Navigation & Drawers:**
   - [Navbar.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/components/layout/Navbar.jsx): Shows active cart badge count synced via `window.dispatchEvent(new Event('cartUpdated'))`.
   - [QuickCartDrawer.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/components/common/QuickCartDrawer.jsx): Slide-over drawer with item listing, quantity increment/decrement, original vs selling price, delivery perk banner, and checkout redirect.
   - [MobileAppBottomBar.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/components/layout/MobileAppBottomBar.jsx): Sticky bottom navigation for mobile with real-time cart badge.

2. **Product Presentation:**
   - [Product/index.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/pages/Product/index.jsx): Product detail page with weight selector, quantity stepper, WhatsApp direct order button, Add to Cart, stock status, ratings, and trust badges.
   - [PremiumProductCard.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/components/common/PremiumProductCard.jsx): Catalog card with discount badges, price comparisons, and quick-add actions.

3. **Admin Layout & Navigation:**
   - [AdminLayout.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/layouts/AdminLayout.jsx): Left sidebar organized by sections (`CORE`, `SALES`, `CATALOG`, `STOREFRONT`, `SETTINGS`) with 10-minute inactivity auto-logout, live notification counts, and responsive drawer.
   - Admin authentication is handled via `pk_auth_session` in `src/services/db.js` (`checkAuth()`, `logout()`, `updateAdminActivity()`).

---

## 3. Current Cart and Checkout Flow

### Cart Storage & State Management
- Implemented in [cart.js](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/services/cart.js).
- Stored under `localStorage.getItem('pk_cart')`.
- State mutation functions: `getCart()`, `addToCart(product, quantity)`, `updateQuantity(id, qty)`, `removeFromCart(id)`, `clearCart()`.
- Updates dispatch a native browser event: `window.dispatchEvent(new Event('cartUpdated'))`.

### Checkout Execution Flow
- Located in [src/pages/Checkout/index.jsx](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/pages/Checkout/index.jsx).
1. **Subtotal Calculation:** `cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)`.
2. **Delivery Fee:**
   - If `subtotal > 399`: Free (`₹0`).
   - If State is Uttar Pradesh (`UP`): `₹79`.
   - Other states: `₹149`.
3. **Existing Discounts (Hardcoded):**
   - Loyalty Coins: If customer has $\ge 2000$ coins and `subtotal >= 999`, allows ₹200 discount.
4. **Order Placement Routes:**
   - **Online (Razorpay):** Calls `http://localhost:4000/api/payment/create-order` with `{ amount, customerDetails, items }`. Opens Razorpay modal. Upon verification via `/api/payment/verify`, calls `finalizeOrderPlacement`.
   - **Cash on Delivery (COD):** Direct call to `finalizeOrderPlacement({ method: 'COD', paymentStatus: 'PENDING' })`.
   - **WhatsApp Order:** Uses `getCartWhatsAppOrderUrl(cartItems, totalAmount, formData)` from [whatsappService.js](file:///Users/apple/Documents/Kalvix%20Nexus%20Dealing%20Projects/Prabhukul/prabhukul-3-main/src/services/whatsappService.js) to open a prefilled WhatsApp chat with the customer's items and total.
5. **Post-Placement Actions:**
   - Saves order document in Firestore `orders` collection.
   - Dispatches adhoc shipment creation to Shiprocket (`syncOrderToShiprocket`).
   - Dispatches admin notification alert to `/api/enquiry-notify`.
   - Clears cart via `clearCart()`.

---

## 4. Current API Contracts & Database Schema

### Database Models (Prisma `backend/prisma/schema.prisma`)
Currently defined models:
- `Product`: `id`, `title`, `price` (Float), `originalPrice` (Float?), `category` (String), `description`, `stock` (Int), `visible` (Boolean), `isFeatured`, `isBestSeller`, `image`.
- `ProductImage`: `id`, `productId`, `url`, `position`.
- `Customer`: `id`, `name`, `email`, `phone`, `address`, `city`, `state`, `pincode`.
- `Order`: `id`, `customerId`, `totalAmount` (Float), `paymentStatus`, `razorpayOrderId`, `razorpayPaymentId`, `shippingStatus`, `awbNumber`, `createdAt`.
- `OrderItem`: `id`, `orderId`, `productId`, `name`, `price`, `quantity`.
- `CMSBlock`, `Campaign`, `Post`, `FollowerStat`.

### Existing Backend Endpoints (`backend/index.ts`)
- `GET /api/products` (supports `?all=true` or default `visible=true`)
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `PATCH /api/products/:id/toggle-status`
- `DELETE /api/products/:id`
- `POST /api/payment/create-order`
- `POST /api/payment/verify`
- `POST /api/shipping/create`
- `GET /api/orders`

---

## 5. Missing Functionality vs. Specification

| Required Feature | Current State | Required Implementation |
|---|---|---|
| **Offer Data Models** | Non-existent in Prisma | Add `Offer`, `OfferCondition`, `OfferReward`, `OfferProduct`, `OfferRedemption`, `OfferUsageLimit`, `OfferBundle`, `OrderOfferSnapshot` to Prisma schema. |
| **Authoritative Engine** | None (client calculates totals with hardcoded ₹200 coin check) | Dedicated `OfferEvaluationService` on backend with integer paise calculation, 13 offer types, and deterministic priority/stacking. |
| **Evaluation Endpoints** | None | `POST /api/offers/evaluate`, `GET /api/offers/active`, `POST /api/offers/recommendations`. |
| **Admin Management UI** | None (no offers tab) | Add `Promotions & Offers` to Admin sidebar, with Offer Builder (all 13 types), Cart Rules, Combo Builder, Free Gifts, and Redemptions analytics. |
| **Storefront Widgets** | Generic badges only | Dynamic offer badges on product pages, tiered progress bar in cart ("Add ₹X more to get 10% OFF"), eligible free gift picker, and combo deals. |
| **Checkout Re-evaluation** | Client trusts local calculation | Server re-evaluates all active offers at `/api/payment/create-order` and checkout confirmation, persisting `OrderOfferSnapshot`. |

---

## 6. Risks, Constraints & Backward Compatibility

1. **Integer Paise Calculation:**
   - Existing Prisma `Product` and `Order` models store prices as `Float` (rupees).
   - In the offers engine, all internal arithmetic must execute in integer paise (`Math.round(rupees * 100)`) to eliminate floating-point drift, then format back cleanly for display and existing order records.
2. **Preservation of Existing Checkout Methods:**
   - **Razorpay**: Must continue to use live credentials without breaking signature verification.
   - **WhatsApp Checkout**: Must display applied offer codes and discounts in the formatted WhatsApp message string.
   - **Shiprocket Integration**: The subtotal, discountAmount, and deliveryFee passed to Shiprocket must match the verified final values.
3. **Database Migration Safety:**
   - Must perform `prisma migrate dev` or `prisma db push` additively without dropping existing `Customer`, `Order`, `OrderItem`, or `Product` tables in Neon PostgreSQL.
4. **Offline / Fallback Resilience:**
   - Frontend must handle cases gracefully if the backend evaluation endpoint is temporarily slow or unreachable (display standard catalog price without breaking checkout).

---

## 7. Recommended Integration Points

1. **Backend Integration:**
   - Implement `backend/src/services/OfferEvaluationService.ts`.
   - Implement route handlers in `backend/src/routes/offerRoutes.ts` and mount on `backend/index.ts` under `/api/offers` and `/api/admin/offers`.
   - Update `POST /api/payment/create-order` in `backend/index.ts` to call `OfferEvaluationService.evaluate()` authoritatively.
2. **Frontend Admin Integration:**
   - Add `{ name: 'Smart Offers & Discounts', path: '/admin/offers', icon: Sparkles, category: 'SALES' }` into `src/layouts/AdminLayout.jsx`.
   - Create `src/pages/Admin/Offers/` with Overview, Create/Edit Form, Combo Builder, Gift Manager, and Redemptions Analytics.
3. **Storefront Integration:**
   - Create `src/services/offerApi.js` to communicate with `/api/offers/evaluate`.
   - Update `QuickCartDrawer.jsx` to render unlock progress and free gift selection.
   - Update `Product/index.jsx` to show applicable offer badges and bundle upsells.
   - Update `Checkout/index.jsx` to call `/api/offers/evaluate` on cart change and pass the validated token/breakdown to order placement.
