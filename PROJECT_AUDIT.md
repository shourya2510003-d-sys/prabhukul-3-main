# PRABHUKUL SMART OFFERS & GROWTH ENGINE
## Comprehensive System & Repository Audit (Phase 0)

**Date of Audit:** November 21, 2026  
**Status:** Audit Complete — Pending Approval for Implementation Phase 1  
**Scope:** Blinkit-Inspired Threshold Deals (₹399, ₹599, ₹999), Server-Side Eligible Subtotal, Gold Coins Wallet Ledger, Digital Loyalty Stamp Card, and Refer & Earn Program.

---

### 1. CONFIRMED ARCHITECTURE

| Component | Confirmed Stack / Implementation | Notes |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19.2 + Vite 8.1.4 + React Router DOM v7 | Single-page application with pre-rendering (`scripts/prerender.js`) for 32 product routes. |
| **Styling & Motion** | Tailwind CSS 3.4.17 + Framer Motion 12.42.2 | Amazon/Heritage aesthetic with custom styling tokens. |
| **State & Cart Layer** | `src/services/cart.js` + Custom Event `cartUpdated` | LocalStorage key: `pk_cart`. Drawer: `QuickCartDrawer.jsx`. |
| **Backend REST API** | Express + TypeScript (`ts-node --transpile-only`) on Port 4000 | Authoritative offer evaluation, Razorpay order creation, product API. |
| **Database & ORM** | PostgreSQL (Neon serverless) + Prisma 5.22.0 | Schema at `backend/prisma/schema.prisma`. |
| **Payment Gateway** | Razorpay Standard Checkout (`checkout.js`) | Test Key: `rzp_test_1DP5mmOlF5G5ag`. Backend verifies signature & persists snapshot. |
| **Admin Panel** | `src/pages/Admin/` inside `AdminLayout.jsx` | Subsections: Overview, Products, Orders, Customers, Offers, Analytics, Settings. |

---

### 2. EXISTING REUSABLE COMPONENTS & HOOKS

1. **`QuickCartDrawer.jsx` (`src/components/common/QuickCartDrawer.jsx`):**
   - Slide-over drawer reacting to `cartUpdated` window events.
   - Already calls `evaluateOffers()` from `src/services/offerApi.js`.
   - **Ideal integration point** for the **Threshold Progress Bar** and **Unlocked Deal Shelf** (Blinkit-style carousel for ₹1 / ₹9 products).
2. **`OfferEvaluationService.ts` (`backend/src/services/OfferEvaluationService.ts`):**
   - Production-ready calculation engine running in pure **integer paise**.
   - Handles multi-offer resolution, stacking compatibility, and snapshot generation.
3. **`PaymentIcons.jsx` (`src/components/common/PaymentIcons.jsx`):**
   - High-fidelity vector assets for GPay, PhonePe, Paytm, Cards, and Banks.
4. **`customerAuth.js` (`src/services/customerAuth.js`):**
   - Customer login/signup tracking. Currently holds gold coins in client state. Needs to be synchronized with the new authoritative server-side ledger.

---

### 3. CURRENT CART & CHECKOUT FLOW AUDIT

```
[Storefront / Product Page]
        │
        ▼ (addToCart)
[src/services/cart.js] ── (event 'cartUpdated') ──► [QuickCartDrawer.jsx]
        │                                                  │
        │                                                  ▼ POST /api/offers/evaluate
        │                                          [OfferEvaluationService.ts]
        ▼ (navigate('/checkout'))                          │
[src/pages/Checkout/index.jsx]                             ▼
        │                                          Eligible Subtotal & Tiers
        ▼ POST /api/payment/create-order
[backend/index.ts] ──► [Neon DB / Razorpay API]
        │
        ▼ window.Razorpay.open()
[Order Confirmation & Snapshot Persistence]
```

---

### 4. CURRENT API CONTRACTS & DATABASE RELATIONSHIPS

- **Active Models in Neon DB:**
  - `Customer`: Profile, address, phone, orders.
  - `Order` & `OrderItem`: Order metadata, payment status, AWB, items.
  - `Product` & `ProductImage`: Real catalog SKUs, stock, category, price.
  - `Offer`, `OfferProduct`, `OfferReward`, `OfferBundle`, `OfferGift`, `OrderOfferSnapshot`.
- **Existing API Routes:**
  - `POST /api/offers/evaluate` — Calculates cart savings and unlocked gifts.
  - `POST /api/payment/create-order` — Creates Razorpay order and links snapshot.
  - `GET /api/products` — Product catalog with multi-image gallery.

---

### 5. CRITICAL RISKS & TECHNICAL SAFEGUARDS (PHASE 0 AUDIT)

1. **The "Artificially Inflating Subtotal" Vulnerability (Master Rule #4):**
   - *Risk:* If a customer with ₹398 in normal products adds a ₹1 promotional deal product, a naive sum makes the cart ₹399, prematurely unlocking Tier 1 benefits.
   - *Fix:* Every deal item is flagged with `isDealProduct: true` and `dealTier: 1 | 2 | 3`. `OfferEvaluationService` strictly excludes `isDealProduct === true` items when calculating `eligibleThresholdSubtotalPaise`.
2. **Race Conditions on Limited-Stock ₹1 Deals:**
   - *Risk:* Multiple customers checking out the last ₹1 unit simultaneously.
   - *Fix:* Atomic stock reservation inside Prisma interactive transactions (`prisma.$transaction`) at order creation.
3. **Double Discount Stacking on Existing Products:**
   - *Risk:* Digestives (18% off) or Hing (10% off) getting double-discounted by combo or threshold rules.
   - *Fix:* Existing product discounts are catalog-level; threshold deal pricing applies strictly to designated deal SKUs without altering normal merchandise discounts.
4. **Gold Coins Security & Client Tampering:**
   - *Risk:* Coins currently tracked in `customerAuth.js` localStorage could be manipulated via DevTools.
   - *Fix:* Introduce `GoldCoinWallet` and `GoldCoinTransaction` ledger in PostgreSQL. Client balances are read-only and recalculated on the server.
5. **Self-Referral & Fraud:**
   - *Risk:* Customers creating duplicate phone numbers/emails to earn referral coins.
   - *Fix:* Phone verification, device fingerprinting, and requiring qualifying order delivery (`shippingStatus === 'DELIVERED'`) before crediting referral rewards.
