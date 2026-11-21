# PRABHUKUL SMART OFFERS & GROWTH ENGINE
## Implementation Plan & Phased Roadmap

**Engine Version:** 2.0 (Blinkit-Inspired Threshold Deals + Loyalty & Growth)  
**Execution Mode:** Phased Gate Progression (Phase 0 -> Phase 8)

---

### Phase Breakdown & Deliverables

```
Phase 0: System Audit & Alignment ──► [COMPLETE]
   │
Phase 1: Database & Backend Foundation
   ├── Additive Prisma schema (CampaignTier, CampaignDealProduct, GoldCoinWallet, LoyaltyCard, ReferralCode)
   └── Run safe Prisma db push / migrations
   │
Phase 2: Threshold-Based Deals Engine (OfferEvaluationService Extension)
   ├── Pure integer paise calculations
   ├── Strict exclusion of deal items from threshold subtotal
   ├── Tier logic (₹399, ₹599, ₹999) + Free delivery injection
   └── Unit test suite for 100% test coverage
   │
Phase 3: Storefront Cart & Deal Shelf Experience
   ├── QuickCartDrawer Blinkit-style progress indicator
   ├── Unlocked Deal Carousel (Exclusive ₹1 / ₹9 cards)
   ├── Locked Tier Previews ("Add ₹X to unlock")
   └── Mobile-first responsiveness
   │
Phase 4: Checkout & Order Protection
   ├── Revalidation of deal eligibility at checkout
   ├── Atomic inventory reservation in Prisma transaction
   ├── OrderOfferSnapshot persistence
   └── Payment failure & cancellation reversal hooks
   │
Phase 5: Marketing & Growth Admin Panel
   ├── New "Marketing & Growth" navigation in AdminLayout
   ├── Unlockable Deals Campaign Manager
   ├── Margin protection warning floor
   └── Real-time redemption analytics
   │
Phase 6: Authoritative Gold Coins Wallet Ledger
   ├── PostgreSQL transaction ledger (Earn, Redeem, Reversal)
   ├── Customer Profile Wallet UI
   └── Rule enforcement at ₹999 threshold
   │
Phase 7: Digital Loyalty Card & Refer & Earn Program
   ├── 5-Stamp Digital Card (₹1,999 qualifying spend -> Free 2-pack gift)
   ├── Shareable referral links & WhatsApp integration
   └── Fraud prevention & delivery-triggered reward credits
   │
Phase 8: Comprehensive QA, Security & Verification
   ├── Automated end-to-end testing of all 18 test scenarios
   ├── Core Web Vitals & SEO verification
   └── Final release checklist & rollback plan
```

---

### Detailed Acceptance Criteria by Gate

- **Gate 1 (Backend Foundation):** Database models generated without impacting existing tables or wiping customer records.
- **Gate 2 (Deals Engine):** Automated test confirms that a cart with ₹398 in normal products plus a ₹1 deal product remains at ₹398 eligible subtotal and does **not** unlock Tier 1.
- **Gate 3 (Cart UI):** Dynamic drawer displays current tier, remaining amount to next tier, and unlocked deal shelf with one-tap add.
- **Gate 4 (Checkout):** Razorpay order reflects exact verified backend amount; deal products cannot be purchased if threshold drops.
- **Gate 5 (Admin):** Admins can create campaigns, pick products from catalog, set ₹1/₹9 or custom prices, and set stock limits without touching code.
- **Gate 6 & 7 (Coins & Growth):** Immutable ledger for coins, 5-stamp loyalty card, and tamper-proof referral attribution.
- **Gate 8 (Production Readiness):** Build succeeds, all tests pass, zero SEO regressions.
