# DATABASE CHANGE PLAN
### Prabhukul Smart Offers & Growth Engine (Additive Extensions)

**Strategy:** Strictly Additive. Existing tables (`Product`, `Customer`, `Order`, `OrderItem`, `Offer`) remain intact. New relational models will link via foreign keys.

---

### New & Extended Prisma Domain Models

```prisma
// 1. THRESHOLD-BASED UNLOCKABLE DEALS & TIERS

model CampaignTier {
  id                   Int                   @id @default(autoincrement())
  tierNumber           Int                   // 1, 2, 3
  name                 String                // e.g. "Bronze Delight", "Silver Feast", "Gold Heritage"
  minSubtotalPaise     Int                   // 39900 (₹399), 59900 (₹599), 99900 (₹999)
  benefitsDescription  String                // "Free Pan-India Delivery + Exclusive Deals"
  freeShipping         Boolean               @default(true)
  coinsRedeemEligible  Boolean               @default(false) // true for Tier 3 (₹999)
  isActive             Boolean               @default(true)
  dealProducts         CampaignDealProduct[]
  createdAt            DateTime              @default(now())
  updatedAt            DateTime              @updatedAt

  @@unique([tierNumber])
}

model CampaignDealProduct {
  id                   Int           @id @default(autoincrement())
  tierId               Int
  tier                 CampaignTier  @relation(fields: [tierId], references: [id], onDelete: Cascade)
  productId            Int
  product              Product       @relation(fields: [productId], references: [id], onDelete: Cascade)
  promotionalPricePaise Int          // 100 (₹1), 900 (₹9), or any custom price in paise
  campaignStock        Int           @default(100)
  claimedCount         Int           @default(0)
  maxPerCustomer       Int           @default(1)
  maxPerOrder          Int           @default(1)
  isActive             Boolean       @default(true)
  startDate            DateTime?
  endDate              DateTime?
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt

  @@index([tierId])
  @@index([productId])
  @@index([isActive])
}

// 2. AUTHORITATIVE GOLD COINS REWARDS WALLET

model GoldCoinWallet {
  id              Int                   @id @default(autoincrement())
  customerId      Int                   @unique
  customer        Customer              @relation(fields: [customerId], references: [id], onDelete: Cascade)
  balance         Int                   @default(0) // Integer coins balance
  pendingCoins    Int                   @default(0) // Coins to be credited on order delivery
  totalEarned     Int                   @default(0)
  totalRedeemed   Int                   @default(0)
  transactions    GoldCoinTransaction[]
  updatedAt       DateTime              @updatedAt
}

model GoldCoinTransaction {
  id              Int            @id @default(autoincrement())
  walletId        Int
  wallet          GoldCoinWallet @relation(fields: [walletId], references: [id], onDelete: Cascade)
  type            String         // EARN, REDEEM, WELCOME_BONUS, REFERRAL_BONUS, ORDER_REVERSAL, ADMIN_ADJUSTMENT
  coins           Int            // Positive for credit, negative for debit
  orderId         Int?
  description     String
  createdAt       DateTime       @default(now())

  @@index([walletId])
  @@index([orderId])
}

// 3. DIGITAL LOYALTY STAMP CARD (5 STAMPS + ₹1,999 SPEND = FREE 2-PACK GIFT)

model LoyaltyCard {
  id              Int             @id @default(autoincrement())
  customerId      Int             @unique
  customer        Customer        @relation(fields: [customerId], references: [id], onDelete: Cascade)
  stampsEarned    Int             @default(0) // Max 5 stamps
  cumulativeSpendPaise Int        @default(0) // Must reach 199900 paise (₹1,999)
  rewardClaimed   Boolean         @default(false)
  rewardClaimedAt DateTime?
  stamps          LoyaltyStamp[]
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}

model LoyaltyStamp {
  id              Int         @id @default(autoincrement())
  cardId          Int
  card            LoyaltyCard @relation(fields: [cardId], references: [id], onDelete: Cascade)
  orderId         Int         @unique
  spendPaise      Int
  stampedAt       DateTime    @default(now())

  @@index([cardId])
}

// 4. TWO-SIDED REFER & EARN PLATFORM

model ReferralCode {
  id              Int                  @id @default(autoincrement())
  customerId      Int                  @unique
  customer        Customer             @relation(fields: [customerId], references: [id], onDelete: Cascade)
  code            String               @unique // e.g. "PRABHU-SHOURYA10"
  totalClicks     Int                  @default(0)
  successfulSignups Int                @default(0)
  attributions    ReferralAttribution[]
  createdAt       DateTime             @default(now())
}

model ReferralAttribution {
  id              Int           @id @default(autoincrement())
  referralCodeId  Int
  referralCode    ReferralCode  @relation(fields: [referralCodeId], references: [id], onDelete: Cascade)
  referredCustomerId Int        @unique
  referredCustomer   Customer   @relation(fields: [referredCustomerId], references: [id], onDelete: Cascade)
  status          String        // PENDING, QUALIFIED, REWARDED, CANCELLED
  qualifyingOrderId Int?
  rewardPaidAt    DateTime?
  createdAt       DateTime      @default(now())

  @@index([referralCodeId])
}
```

---

### Migration & Integrity Protocol
1. Safe push via `npx prisma db push` with foreign key integrity.
2. Seed default tiers:
   - Tier 1: ₹399 threshold, Free delivery, Tier 1 deals.
   - Tier 2: ₹599 threshold, Free delivery, Tier 2 deals.
   - Tier 3: ₹999 threshold, Free delivery, Tier 3 deals + Gold Coins redemption.
3. No downtime, zero data destruction.
