# API CONTRACT SPECIFICATION
### Prabhukul Smart Offers & Growth Engine (v2.0)

All currency calculations strictly use **integer paise** (₹1 = 100 paise) across all endpoints.

---

### 1. `POST /api/offers/evaluate`
Evaluates cart subtotal, determines unlocked tiers, calculates remaining amount to next tier, and returns eligible deal items.

#### Request Payload:
```json
{
  "items": [
    {
      "productId": 1,
      "title": "Special Compound Hing Powder 50g",
      "price": 280,
      "quantity": 1,
      "category": "Hing",
      "isDealProduct": false
    },
    {
      "productId": 8,
      "title": "Mini Hing Pack (Promotional Deal)",
      "price": 1,
      "quantity": 1,
      "category": "Hing",
      "isDealProduct": true,
      "dealTier": 1
    }
  ],
  "customer": {
    "id": 12,
    "email": "customer@example.com",
    "phone": "+919876543210"
  },
  "shippingState": "Uttar Pradesh"
}
```

#### Authoritative Response:
```json
{
  "eligibleThresholdSubtotalPaise": 28000,
  "normalMerchandisePaise": 28000,
  "promotionalDealsPaise": 100,
  "originalSubtotalPaise": 28100,
  "totalDiscountPaise": 0,
  "shippingPaise": 0,
  "finalPayablePaise": 28100,
  "activeTier": null,
  "nextTier": {
    "tierNumber": 1,
    "name": "Tier 1: Bronze Delight",
    "minSubtotalPaise": 39900,
    "neededAmountPaise": 11900,
    "rewardDescription": "Free Pan-India Delivery + ₹1 Deals"
  },
  "unlockedDeals": [],
  "lockedTiers": [
    {
      "tierNumber": 1,
      "minSubtotalPaise": 39900,
      "previewDeals": [
        {
          "productId": 8,
          "name": "Mini Hing Pack 10g",
          "originalPricePaise": 4900,
          "promotionalPricePaise": 100,
          "savingsPaise": 4800,
          "image": "/assets/product-select-goli.jpg"
        }
      ]
    },
    {
      "tierNumber": 2,
      "minSubtotalPaise": 59900,
      "previewDeals": []
    },
    {
      "tierNumber": 3,
      "minSubtotalPaise": 99900,
      "previewDeals": []
    }
  ],
  "goldCoinsEligibility": {
    "isEligible": false,
    "reason": "Unlocked at ₹999 cart threshold"
  }
}
```

---

### 2. `POST /api/growth/deals/claim`
Validates that a deal product can be added to the customer's cart.

#### Request:
```json
{
  "dealProductId": 3,
  "customerId": 12,
  "cartEligibleSubtotalPaise": 42000
}
```

#### Response:
```json
{
  "success": true,
  "dealItem": {
    "productId": 8,
    "title": "Mini Hing Pack 10g",
    "promotionalPrice": 1,
    "promotionalPricePaise": 100,
    "isDealProduct": true,
    "dealTier": 1
  }
}
```

---

### 3. `GET /api/growth/loyalty/:customerId`
Returns current digital stamp card progress.

#### Response:
```json
{
  "stampsEarned": 3,
  "maxStamps": 5,
  "cumulativeSpendPaise": 145000,
  "targetSpendPaise": 199900,
  "isRewardUnlocked": false,
  "remainingStamps": 2,
  "remainingSpendPaise": 54900,
  "rewardDescription": "Complimentary Prabhukul Premium 2-Pack Gift Box"
}
```

---

### 4. `GET /api/growth/referral/:customerId`
Returns unique referral code and tracking stats.

#### Response:
```json
{
  "referralCode": "PRABHU-SHOURYA10",
  "shareUrl": "https://prabhukul.com?ref=PRABHU-SHOURYA10",
  "whatsappShareText": "Try pure authentic Hathras Hing from Prabhukul! Use my link to get a special welcome discount on your first order: https://prabhukul.com?ref=PRABHU-SHOURYA10",
  "totalClicks": 14,
  "successfulSignups": 2,
  "rewardsEarnedCoins": 1000
}
```
