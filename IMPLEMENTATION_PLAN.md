# PRABHUKUL SMART OFFERS ENGINE — IMPLEMENTATION PLAN

**Date:** 2026-11-20  
**Project:** Prabhukul Ecommerce (`prabhukul-3-main`)  
**Specification Version:** v1.0  
**Status:** Ready for Review (Task 01 Gate)

---

## Phase Overview

```mermaid
flowchart TD
    T1[Task 01: Repository Audit & Planning] -->|Review Gate| T2[Task 02: Database Foundation]
    T2 --> T3[Task 03: Offer Calculation Engine]
    T3 --> T4[Task 04: Backend API Integration]
    T4 --> T5[Task 05: Admin Management UI]
    T5 --> T6[Task 06: Storefront Integration]
    T6 --> T7[Task 07: Authoritative Checkout & Snapshot]
    T7 --> T8[Task 08: End-to-End QA & Verification]
```

---

## Detailed Task Breakdown

### TASK 02 — Database Foundation (Priority: Critical)
- **Objective:** Add comprehensive offer schemas to `backend/prisma/schema.prisma` without disturbing existing tables.
- **Models to Introduce:**
  - `Offer`: Core offer entity (id, code, name, description, offerType, priority, isActive, startDate, endDate, minCartValuePaise, maxDiscountPaise, discountValue, isStackable, globalLimit, perCustomerLimit, usageCount).
  - `OfferCondition`: Conditions on products, categories, first-order, repeat customers.
  - `OfferReward`: Reward definition (percentage, flat, free gift, free shipping, BXGY reward).
  - `OfferProduct`: Direct product/category whitelist & exclusion relations.
  - `OfferBundle` & `OfferBundleItem`: Product combo configurations with required quantities and bundle price.
  - `OfferRedemption`: Record of redemptions per customer and order for strict rate-limiting.
  - `OrderOfferSnapshot`: Preserves exact historical discount calculation, applied offer list, and items in the order.
- **Verification:** Execute `npx prisma db push` (or migration) against Neon PostgreSQL, verify referential integrity, and confirm zero regression on existing tables.

---

### TASK 03 — Centralized Offer Calculation Engine (Priority: Critical)
- **Objective:** Create `backend/src/services/OfferEvaluationService.ts` to execute deterministic, non-AI calculation in integer paise.
- **Key Logic Flow:**
  1. **Cart & Item Normalization**: Convert prices and totals to integer paise (`price * 100`).
  2. **Active Offer Retrieval**: Filter by `isActive = true`, `startDate <= now <= endDate`.
  3. **Cart Threshold & Customer Check**: Validate cart subtotal $\ge$ `minCartValuePaise`, first-order vs repeat eligibility via customer orders.
  4. **Redemption Limits Check**: Enforce global usage and customer-specific usage caps.
  5. **13 Offer Type Calculators**:
     - *Percentage Discount* (with `maxDiscountPaise` cap)
     - *Flat Discount*
     - *Minimum Cart Value Discount*
     - *Tiered Cart Discounts*
     - *Buy X Get Y (BXGY)*
     - *Product & Category Specific Offers*
     - *Combo & Bundle Discounts*
     - *Free Gift Offers* (automatic or user-selected)
     - *Free Shipping Offers*
     - *First-Order Offers*
     - *Repeat-Customer Offers*
     - *Scheduled Campaigns*
  6. **Stacking & Conflict Resolution**: Group non-stackable offers and select the highest saving; permit stackable free shipping/gifts where allowed.
  7. **Output Contract**: Return `{ originalSubtotalPaise, totalDiscountPaise, finalPayablePaise, appliedOffers, unlockedGifts, nextTierSuggestion }`.
- **Unit Tests**: Implement comprehensive test suite covering all 13 offer types, boundary conditions, and stacking combinations.

---

### TASK 04 — Backend API Integration (Priority: High)
- **Objective:** Implement REST endpoints in Express backend.
- **Endpoints:**
  - `POST /api/offers/evaluate`: Public/storefront evaluation endpoint (cart items + optional customer ID).
  - `GET /api/offers/active`: Public list of active promotion banners and badges.
  - `GET /api/admin/offers`: Admin list with filters and search.
  - `POST /api/admin/offers`: Create new offer with validation.
  - `GET /api/admin/offers/:id`: Single offer details with conditions and rewards.
  - `PUT /api/admin/offers/:id`: Update existing offer.
  - `PATCH /api/admin/offers/:id/status`: Toggle active / paused status.
  - `GET /api/admin/offers/analytics`: Redemptions count, discount given, orders influenced.
- **Security & Authorization**: Validate admin session, enforce schema validation on payloads, handle transaction rollbacks.

---

### TASK 05 — Admin Management Module (Priority: High)
- **Objective:** Build an intuitive, rich management interface in Prabhukul's Admin panel.
- **Location:** `src/pages/Admin/Offers/` + Link in `AdminLayout.jsx`.
- **Views:**
  1. **Offers Dashboard**: Live metrics (Active offers, Total redemptions, Savings delivered), search & filter bar.
  2. **Offer Creator / Editor**: Dynamic form adapting to chosen offer type (e.g. tier builder for Tiered offers, product pickers for BXGY and Combos, gift selector for Free Gift).
  3. **Combo Builder**: Dedicated bundle creation interface with product selector and bundle pricing.
  4. **Redemption History & Analytics**: Log of orders where offers were applied.

---

### TASK 06 — Storefront Integration (Priority: High)
- **Objective:** Seamlessly present offers across user touchpoints.
- **Integrations:**
  - **Product Page (`src/pages/Product/index.jsx`):**
    - "Offers Available" pill and promo cards (e.g., "Buy 2 Get 1 Free", "Flat 10% OFF").
    - Bundle upsell section ("Frequently Bought Together").
  - **Quick Cart Drawer (`src/components/common/QuickCartDrawer.jsx`):**
    - Dynamic tier progress bar (e.g., *"Add ₹150 more to unlock Free Gift!"*).
    - Applied discount breakdown tag.
    - Free gift preview card when unlocked.

---

### TASK 07 — Authoritative Checkout & Snapshot (Priority: Critical)
- **Objective:** Secure order placement by guaranteeing all final prices and discounts are verified server-side.
- **Workflow:**
  1. `Checkout/index.jsx` passes cart items to `POST /api/offers/evaluate`.
  2. Before creating Razorpay order or COD order, backend recalculates total directly from database product prices and active offers.
  3. Price overrides from client browser are strictly rejected.
  4. `OrderOfferSnapshot` is recorded with order ID, applied offer IDs, discount amount, and free gifts.
  5. WhatsApp order message formatting updated to show applied discounts and offer codes.
  6. Shiprocket sync receives verified subtotal, discount, and final amount.

---

### TASK 08 — End-to-End Quality Assurance (Priority: Critical)
- **Objective:** Comprehensive testing and verification across entire system.
- **Deliverables:**
  - Test run across all 13 offer types.
  - Razorpay, COD, and WhatsApp checkout end-to-end tests.
  - Mobile responsiveness verification (iPhone & Android screen sizes).
  - Regression testing on existing product catalog, admin sections, and SEO routes.
  - Publication of `QA_REPORT.md` and `PROJECT_STATUS.md`.
