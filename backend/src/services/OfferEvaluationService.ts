import { PrismaClient } from '@prisma/client';

export interface CartItemInput {
  productId: number;
  quantity: number;
  price?: number; // client reported price (will be strictly overridden by DB in authoritative mode)
  title?: string;
  category?: string;
  isDealProduct?: boolean;
  dealTier?: number;
}

export interface CustomerContext {
  id?: number;
  email?: string;
  phone?: string;
}

export interface EvaluationInput {
  items: CartItemInput[];
  customer?: CustomerContext;
  shippingState?: string;
  isAuthoritative?: boolean; // if true, reads product price directly from DB
}

export interface AppliedOfferSummary {
  id: number;
  code: string;
  name: string;
  offerType: string;
  discountPaise: number;
  description: string;
}

export interface UnlockedGift {
  productId: number;
  title: string;
  image: string;
  quantity: number;
  isAutoApply: boolean;
  offerCode: string;
}

export interface NextTierSuggestion {
  neededAmountPaise: number;
  rewardDescription: string;
  tierCode: string;
}

export interface UnlockedDealItem {
  id: number;
  productId: number;
  name: string;
  image: string;
  originalPricePaise: number;
  promotionalPricePaise: number;
  savingsPaise: number;
  tierNumber: number;
  campaignStock: number;
  maxPerCustomer: number;
}

export interface LockedTierPreview {
  tierNumber: number;
  name: string;
  minSubtotalPaise: number;
  neededAmountPaise: number;
  benefitsDescription: string;
  previewDeals: Array<{
    productId: number;
    name: string;
    image: string;
    originalPricePaise: number;
    promotionalPricePaise: number;
    savingsPaise: number;
  }>;
}

export interface PricingEvaluationResult {
  eligibleThresholdSubtotalPaise: number;
  normalMerchandisePaise: number;
  promotionalDealsPaise: number;
  originalSubtotalPaise: number;
  totalDiscountPaise: number;
  shippingPaise: number;
  finalPayablePaise: number;
  activeTiers: number[];
  unlockedDeals: UnlockedDealItem[];
  lockedTiers: LockedTierPreview[];
  appliedOffers: AppliedOfferSummary[];
  unlockedGifts: UnlockedGift[];
  nextTier?: NextTierSuggestion | null;
  coinsEligibility?: {
    isEligible: boolean;
    reason: string;
  };
  validationErrors?: string[];
}

export class OfferEvaluationService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Deterministic, 100% integer paise pricing and smart offer evaluation
   */
  async evaluate(input: EvaluationInput): Promise<PricingEvaluationResult> {
    const { items, customer, shippingState, isAuthoritative = false } = input;
    const now = new Date();

    if (!items || items.length === 0) {
      // Fetch default active tiers for previews even if cart is empty
      const campaignTiers = await this.prisma.campaignTier.findMany({
        where: { isActive: true },
        include: {
          dealProducts: {
            where: { isActive: true },
            include: { product: true }
          }
        },
        orderBy: { tierNumber: 'asc' }
      });

      const emptyLockedTiers: LockedTierPreview[] = campaignTiers.map((t) => ({
        tierNumber: t.tierNumber,
        name: t.name,
        minSubtotalPaise: t.minSubtotalPaise,
        neededAmountPaise: t.minSubtotalPaise,
        benefitsDescription: t.benefitsDescription,
        previewDeals: t.dealProducts.map((dp) => ({
          productId: dp.productId,
          name: dp.product.title,
          image: dp.product.image || '',
          originalPricePaise: Math.round(dp.product.price * 100),
          promotionalPricePaise: dp.promotionalPricePaise,
          savingsPaise: Math.max(0, Math.round(dp.product.price * 100) - dp.promotionalPricePaise)
        }))
      }));

      return {
        eligibleThresholdSubtotalPaise: 0,
        normalMerchandisePaise: 0,
        promotionalDealsPaise: 0,
        originalSubtotalPaise: 0,
        totalDiscountPaise: 0,
        shippingPaise: 0,
        finalPayablePaise: 0,
        activeTiers: [],
        unlockedDeals: [],
        lockedTiers: emptyLockedTiers,
        appliedOffers: [],
        unlockedGifts: [],
        coinsEligibility: {
          isEligible: false,
          reason: 'Unlock at ₹999 cart threshold'
        }
      };
    }

    // 1. Fetch server-side product prices, category and inventory
    const productIds = items.map((i) => i.productId).filter(Boolean);
    const dbProducts = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, title: true, price: true, category: true, stock: true, visible: true, image: true }
    });

    const productMap = new Map<number, typeof dbProducts[0]>();
    dbProducts.forEach((p) => productMap.set(p.id, p));

    // Calculate authoritative original subtotal in integer paise
    // STRICT RULE: Separate normal merchandise from promotional threshold deal products
    let normalMerchandisePaise = 0;
    let promotionalDealsPaise = 0;
    let originalSubtotalPaise = 0;

    const resolvedItems: Array<{
      productId: number;
      title: string;
      unitPricePaise: number;
      quantity: number;
      category: string;
      itemTotalPaise: number;
      isDealProduct: boolean;
      dealTier?: number;
    }> = [];

    for (const item of items) {
      const dbProd = productMap.get(item.productId);
      const isDealProduct = Boolean(item.isDealProduct);
      const priceInRupees = (isAuthoritative && dbProd && !isDealProduct) ? dbProd.price : (item.price ?? dbProd?.price ?? 0);
      const unitPricePaise = Math.round(priceInRupees * 100);
      const qty = Math.max(1, item.quantity || 1);
      const itemTotalPaise = unitPricePaise * qty;

      originalSubtotalPaise += itemTotalPaise;
      if (isDealProduct) {
        promotionalDealsPaise += itemTotalPaise;
      } else {
        normalMerchandisePaise += itemTotalPaise;
      }

      resolvedItems.push({
        productId: item.productId,
        title: dbProd?.title || item.title || `Product #${item.productId}`,
        unitPricePaise,
        quantity: qty,
        category: dbProd?.category || item.category || 'General',
        itemTotalPaise,
        isDealProduct,
        dealTier: item.dealTier
      });
    }

    // Eligible threshold subtotal is STRICTLY normal merchandise subtotal
    const eligibleThresholdSubtotalPaise = normalMerchandisePaise;

    // 2. Fetch Customer Order History for First-Order & Repeat-Customer rules
    let isFirstOrder = true;
    let isRepeatCustomer = false;
    let customerOrderCount = 0;

    if (customer?.id) {
      customerOrderCount = await this.prisma.order.count({
        where: { customerId: customer.id, paymentStatus: 'SUCCESS' }
      });
      isFirstOrder = customerOrderCount === 0;
      isRepeatCustomer = customerOrderCount > 0;
    } else if (customer?.email || customer?.phone) {
      const existingCustomer = await this.prisma.customer.findFirst({
        where: {
          OR: [
            customer.email ? { email: customer.email } : {},
            customer.phone ? { phone: customer.phone } : {}
          ]
        },
        include: { orders: { where: { paymentStatus: 'SUCCESS' } } }
      });
      if (existingCustomer) {
        customerOrderCount = existingCustomer.orders.length;
        isFirstOrder = customerOrderCount === 0;
        isRepeatCustomer = customerOrderCount > 0;
      }
    }

    // 3. Load Active Offers (valid date window, isActive = true)
    const activeOffers = await this.prisma.offer.findMany({
      where: {
        isActive: true,
        OR: [
          { startDate: null, endDate: null },
          { startDate: { lte: now }, endDate: null },
          { startDate: null, endDate: { gte: now } },
          { startDate: { lte: now }, endDate: { gte: now } }
        ]
      },
      include: {
        conditions: true,
        rewards: true,
        products: true,
        bundles: { include: { items: true } },
        gifts: { include: { product: true } }
      },
      orderBy: [{ priority: 'desc' }, { id: 'asc' }]
    });

    // 4. Standard shipping logic (Free pan-India above Rs 399, else UP=Rs 79, other=Rs 149)
    let standardShippingPaise = 0;
    if (originalSubtotalPaise < 39900) {
      const state = (shippingState || '').toLowerCase().trim();
      if (state === 'uttar pradesh' || state === 'up') {
        standardShippingPaise = 7900;
      } else if (state) {
        standardShippingPaise = 14900;
      } else {
        standardShippingPaise = 0; // State not yet provided in early cart view
      }
    }

    // 5. Evaluate individual offer candidates
    interface CandidateReward {
      offer: typeof activeOffers[0];
      discountPaise: number;
      freeShipping: boolean;
      gifts: UnlockedGift[];
      tierSuggestion?: NextTierSuggestion | null;
    }

    const eligibleCandidates: CandidateReward[] = [];

    for (const offer of activeOffers) {
      // Check global usage limit
      if (offer.globalUsageLimit && offer.usageCount >= offer.globalUsageLimit) {
        continue;
      }

      // Check per-customer limit
      if (customer?.id && offer.perCustomerLimit) {
        const custRedemptions = await this.prisma.offerRedemption.count({
          where: { offerId: offer.id, customerId: customer.id }
        });
        if (custRedemptions >= offer.perCustomerLimit) {
          continue;
        }
      }

      // Customer type restrictions
      if (offer.offerType === 'FIRST_ORDER' && !isFirstOrder) {
        continue;
      }
      if (offer.offerType === 'REPEAT_CUSTOMER' && !isRepeatCustomer) {
        continue;
      }

      let discountPaise = 0;
      let freeShipping = false;
      const gifts: UnlockedGift[] = [];
      let tierSuggestion: NextTierSuggestion | null = null;

      // Evaluate by Offer Type
      switch (offer.offerType) {
        case 'PERCENTAGE': {
          if (originalSubtotalPaise >= offer.minCartValuePaise) {
            const pct = offer.discountPercentage || 0;
            let rawDiscount = Math.round((originalSubtotalPaise * pct) / 100);
            if (offer.maxDiscountPaise && rawDiscount > offer.maxDiscountPaise) {
              rawDiscount = offer.maxDiscountPaise;
            }
            discountPaise = rawDiscount;
          }
          break;
        }

        case 'FLAT':
        case 'MIN_CART':
        case 'FIRST_ORDER':
        case 'REPEAT_CUSTOMER':
        case 'SCHEDULED': {
          if (originalSubtotalPaise >= offer.minCartValuePaise) {
            if (offer.discountAmountPaise) {
              discountPaise = offer.discountAmountPaise;
            } else if (offer.discountPercentage) {
              let raw = Math.round((originalSubtotalPaise * offer.discountPercentage) / 100);
              if (offer.maxDiscountPaise && raw > offer.maxDiscountPaise) {
                raw = offer.maxDiscountPaise;
              }
              discountPaise = raw;
            }
          }
          break;
        }

        case 'TIERED': {
          // Conditions contain tier definitions: e.g. [{"minPaise": 49900, "discountPct": 5}, {"minPaise": 99900, "discountPct": 10}, {"minPaise": 149900, "discountPct": 15}]
          let highestTierDiscount = 0;
          let matchedTierPct = 0;
          let nextTier: { minPaise: number; discountPct: number } | null = null;

          const tierCond = offer.conditions.find((c) => c.conditionType === 'TIER_STEP');
          let tiers: Array<{ minPaise: number; discountPct: number }> = [];
          if (tierCond && tierCond.configJson) {
            try {
              tiers = JSON.parse(tierCond.configJson);
              tiers.sort((a, b) => a.minPaise - b.minPaise);
            } catch (e) {
              tiers = [];
            }
          }

          // Evaluate which tier user qualifies for
          for (let i = 0; i < tiers.length; i++) {
            const t = tiers[i];
            if (originalSubtotalPaise >= t.minPaise) {
              matchedTierPct = t.discountPct;
              highestTierDiscount = Math.round((originalSubtotalPaise * t.discountPct) / 100);
            } else if (!nextTier) {
              nextTier = t;
            }
          }

          if (offer.maxDiscountPaise && highestTierDiscount > offer.maxDiscountPaise) {
            highestTierDiscount = offer.maxDiscountPaise;
          }

          discountPaise = highestTierDiscount;

          if (nextTier) {
            tierSuggestion = {
              neededAmountPaise: nextTier.minPaise - originalSubtotalPaise,
              rewardDescription: `${nextTier.discountPct}% OFF`,
              tierCode: offer.code
            };
          }
          break;
        }

        case 'PRODUCT_SPECIFIC': {
          const eligibleProductIds = offer.products.filter((p) => !p.isExclude && p.productId).map((p) => p.productId!);
          const excludedProductIds = offer.products.filter((p) => p.isExclude && p.productId).map((p) => p.productId!);

          let eligibleSubtotalPaise = 0;
          for (const item of resolvedItems) {
            if (eligibleProductIds.includes(item.productId) && !excludedProductIds.includes(item.productId)) {
              eligibleSubtotalPaise += item.itemTotalPaise;
            }
          }

          if (eligibleSubtotalPaise > 0 && originalSubtotalPaise >= offer.minCartValuePaise) {
            if (offer.discountPercentage) {
              let raw = Math.round((eligibleSubtotalPaise * offer.discountPercentage) / 100);
              if (offer.maxDiscountPaise && raw > offer.maxDiscountPaise) raw = offer.maxDiscountPaise;
              discountPaise = raw;
            } else if (offer.discountAmountPaise) {
              discountPaise = Math.min(offer.discountAmountPaise, eligibleSubtotalPaise);
            }
          }
          break;
        }

        case 'CATEGORY_SPECIFIC': {
          const eligibleCats = offer.products.filter((p) => !p.isExclude && p.category).map((p) => p.category!.toLowerCase());
          const excludedCats = offer.products.filter((p) => p.isExclude && p.category).map((p) => p.category!.toLowerCase());

          let eligibleSubtotalPaise = 0;
          for (const item of resolvedItems) {
            const cat = item.category.toLowerCase();
            if (eligibleCats.includes(cat) && !excludedCats.includes(cat)) {
              eligibleSubtotalPaise += item.itemTotalPaise;
            }
          }

          if (eligibleSubtotalPaise > 0 && originalSubtotalPaise >= offer.minCartValuePaise) {
            if (offer.discountPercentage) {
              let raw = Math.round((eligibleSubtotalPaise * offer.discountPercentage) / 100);
              if (offer.maxDiscountPaise && raw > offer.maxDiscountPaise) raw = offer.maxDiscountPaise;
              discountPaise = raw;
            } else if (offer.discountAmountPaise) {
              discountPaise = Math.min(offer.discountAmountPaise, eligibleSubtotalPaise);
            }
          }
          break;
        }

        case 'BXGY': {
          // Buy X Get Y: conditions specify qualifyingProductId, qualifyingQty, rewardProductId, rewardQty, isFree
          const bxgyCond = offer.conditions.find((c) => c.conditionType === 'BXGY');
          if (bxgyCond) {
            try {
              const cfg = JSON.parse(bxgyCond.configJson);
              const qualifyingItem = resolvedItems.find((i) => i.productId === cfg.qualifyingProductId);
              if (qualifyingItem && qualifyingItem.quantity >= cfg.qualifyingQty) {
                const timesTriggered = Math.floor(qualifyingItem.quantity / cfg.qualifyingQty);
                const freeQty = timesTriggered * (cfg.rewardQty || 1);

                // If reward product is in cart, give 100% discount for that quantity
                const rewardInCart = resolvedItems.find((i) => i.productId === cfg.rewardProductId);
                if (rewardInCart) {
                  const qtyToDiscount = Math.min(rewardInCart.quantity, freeQty);
                  discountPaise = qtyToDiscount * rewardInCart.unitPricePaise;
                } else {
                  // Add as unlocked gift
                  const giftProd = productMap.get(cfg.rewardProductId);
                  if (giftProd) {
                    gifts.push({
                      productId: giftProd.id,
                      title: giftProd.title,
                      image: giftProd.image,
                      quantity: freeQty,
                      isAutoApply: true,
                      offerCode: offer.code
                    });
                  }
                }
              }
            } catch (e) {
              console.error('Error parsing BXGY config:', e);
            }
          }
          break;
        }

        case 'COMBO': {
          // Combo bundle: all bundle items must be present in specified quantities
          for (const bundle of offer.bundles) {
            if (!bundle.isActive) continue;
            let bundleMatches = true;
            let standardBundleSumPaise = 0;

            for (const bItem of bundle.items) {
              const cartItem = resolvedItems.find((i) => i.productId === bItem.productId);
              if (!cartItem || cartItem.quantity < bItem.quantity) {
                bundleMatches = false;
                break;
              }
              standardBundleSumPaise += cartItem.unitPricePaise * bItem.quantity;
            }

            if (bundleMatches && standardBundleSumPaise > bundle.bundlePricePaise) {
              discountPaise = Math.max(discountPaise, standardBundleSumPaise - bundle.bundlePricePaise);
            }
          }
          break;
        }

        case 'FREE_GIFT': {
          if (originalSubtotalPaise >= offer.minCartValuePaise) {
            for (const gift of offer.gifts) {
              gifts.push({
                productId: gift.productId,
                title: gift.product.title,
                image: gift.product.image,
                quantity: gift.quantity,
                isAutoApply: gift.isAutoApply,
                offerCode: offer.code
              });
            }
          }
          break;
        }

        case 'FREE_SHIPPING': {
          if (originalSubtotalPaise >= offer.minCartValuePaise) {
            freeShipping = true;
          }
          break;
        }

        default:
          break;
      }

      if (discountPaise > 0 || freeShipping || gifts.length > 0 || tierSuggestion) {
        eligibleCandidates.push({
          offer,
          discountPaise: Math.min(discountPaise, originalSubtotalPaise),
          freeShipping,
          gifts,
          tierSuggestion
        });
      }
    }

    // 6. Stacking Rules & Best Combination Selection
    // - Free gifts and Free shipping can always coexist with monetary discounts.
    // - Among monetary discounts: stackable offers can combine with other stackable offers.
    // - Non-stackable offers compete for the highest monetary saving.

    let bestMonetaryOffers: CandidateReward[] = [];
    let maxMonetaryDiscount = 0;

    // A. Best single non-stackable offer
    const nonStackable = eligibleCandidates.filter((c) => !c.offer.isStackable && c.discountPaise > 0);
    let bestSingleNonStackable: CandidateReward | null = null;
    for (const c of nonStackable) {
      if (c.discountPaise > (bestSingleNonStackable?.discountPaise || 0)) {
        bestSingleNonStackable = c;
      }
    }

    // B. Sum of all stackable offers
    const stackable = eligibleCandidates.filter((c) => c.offer.isStackable && c.discountPaise > 0);
    const sumStackableDiscount = stackable.reduce((sum, c) => sum + c.discountPaise, 0);

    if (bestSingleNonStackable && bestSingleNonStackable.discountPaise >= sumStackableDiscount) {
      bestMonetaryOffers = [bestSingleNonStackable];
      maxMonetaryDiscount = bestSingleNonStackable.discountPaise;
    } else if (stackable.length > 0) {
      bestMonetaryOffers = stackable;
      maxMonetaryDiscount = sumStackableDiscount;
    }

    // Never exceed original subtotal
    maxMonetaryDiscount = Math.min(maxMonetaryDiscount, originalSubtotalPaise);

    // Collect all unlocked gifts and free shipping benefits
    const finalGifts: UnlockedGift[] = [];
    
    // Evaluate Campaign Tiers (Blinkit-inspired Threshold Deals)
    const campaignTiers = await this.prisma.campaignTier.findMany({
      where: { isActive: true },
      include: {
        dealProducts: {
          where: { isActive: true },
          include: { product: true }
        }
      },
      orderBy: { tierNumber: 'asc' }
    });

    const activeTiers: number[] = [];
    const unlockedDeals: UnlockedDealItem[] = [];
    const lockedTiers: LockedTierPreview[] = [];
    let isShippingFreeByTier = false;
    let coinsEligibleByTier = false;

    // Check each tier against the eligibleThresholdSubtotalPaise
    for (const tier of campaignTiers) {
      if (eligibleThresholdSubtotalPaise >= tier.minSubtotalPaise) {
        activeTiers.push(tier.tierNumber);
        if (tier.freeShipping) isShippingFreeByTier = true;
        if (tier.coinsRedeemEligible) coinsEligibleByTier = true;

        tier.dealProducts.forEach((dp) => {
          if (dp.campaignStock > dp.claimedCount) {
            const prodPricePaise = Math.round(dp.product.price * 100);
            unlockedDeals.push({
              id: dp.id,
              productId: dp.productId,
              name: dp.product.title,
              image: dp.product.image || '',
              originalPricePaise: prodPricePaise,
              promotionalPricePaise: dp.promotionalPricePaise,
              savingsPaise: Math.max(0, prodPricePaise - dp.promotionalPricePaise),
              tierNumber: tier.tierNumber,
              campaignStock: dp.campaignStock - dp.claimedCount,
              maxPerCustomer: dp.maxPerCustomer
            });
          }
        });
      } else {
        // Locked Tier
        lockedTiers.push({
          tierNumber: tier.tierNumber,
          name: tier.name,
          minSubtotalPaise: tier.minSubtotalPaise,
          neededAmountPaise: tier.minSubtotalPaise - eligibleThresholdSubtotalPaise,
          benefitsDescription: tier.benefitsDescription,
          previewDeals: tier.dealProducts.map((dp) => ({
            productId: dp.productId,
            name: dp.product.title,
            image: dp.product.image || '',
            originalPricePaise: Math.round(dp.product.price * 100),
            promotionalPricePaise: dp.promotionalPricePaise,
            savingsPaise: Math.max(0, Math.round(dp.product.price * 100) - dp.promotionalPricePaise)
          }))
        });
      }
    }

    let isShippingFree = (eligibleThresholdSubtotalPaise >= 39900) || isShippingFreeByTier;

    // Check free gift candidates
    eligibleCandidates.forEach((c) => {
      if (c.gifts.length > 0) {
        c.gifts.forEach((g) => finalGifts.push(g));
      }
      if (c.freeShipping) {
        isShippingFree = true;
      }
    });

    const finalShippingPaise = isShippingFree ? 0 : standardShippingPaise;
    const finalPayablePaise = Math.max(0, originalSubtotalPaise - maxMonetaryDiscount + finalShippingPaise);

    const appliedOfferSummaries: AppliedOfferSummary[] = bestMonetaryOffers.map((c) => ({
      id: c.offer.id,
      code: c.offer.code,
      name: c.offer.name,
      offerType: c.offer.offerType,
      discountPaise: c.discountPaise,
      description: c.offer.description
    }));

    // If free shipping was applied via a specific offer or tier, add it to applied list
    if (isShippingFree && standardShippingPaise > 0) {
      appliedOfferSummaries.push({
        id: 9999,
        code: 'TIER_FREE_SHIPPING',
        name: 'Free Pan-India Delivery',
        offerType: 'FREE_SHIPPING',
        discountPaise: standardShippingPaise,
        description: 'Unlocked on eligible cart above ₹399'
      });
    }

    // Determine next unlockable tier
    let nextTierResult: NextTierSuggestion | null = null;
    if (lockedTiers.length > 0) {
      const nearestLocked = lockedTiers[0];
      nextTierResult = {
        neededAmountPaise: nearestLocked.neededAmountPaise,
        rewardDescription: `${nearestLocked.name} (${nearestLocked.benefitsDescription})`,
        tierCode: `TIER_${nearestLocked.tierNumber}`
      };
    }

    return {
      eligibleThresholdSubtotalPaise,
      normalMerchandisePaise,
      promotionalDealsPaise,
      originalSubtotalPaise,
      totalDiscountPaise: maxMonetaryDiscount,
      shippingPaise: finalShippingPaise,
      finalPayablePaise,
      activeTiers,
      unlockedDeals,
      lockedTiers,
      appliedOffers: appliedOfferSummaries,
      unlockedGifts: finalGifts,
      nextTier: nextTierResult,
      coinsEligibility: {
        isEligible: coinsEligibleByTier,
        reason: coinsEligibleByTier 
          ? 'Eligible to redeem up to 2,000 Gold Coins (-₹200)'
          : 'Unlock at ₹999 cart threshold'
      }
    };
  }
}
