import { PrismaClient } from '@prisma/client';
import { OfferEvaluationService } from '../services/OfferEvaluationService';

const prisma = new PrismaClient();
const engine = new OfferEvaluationService(prisma);

async function runTests() {
  console.log('🧪 Starting Smart Offers Engine Test Suite...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      failed++;
    }
  }

  try {
    // Clean up test offers
    await prisma.offerRedemption.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerEvent.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerProduct.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerCondition.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerBundle.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerGift.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offer.deleteMany({ where: { code: { startsWith: 'TEST_' } } });

    // Ensure sample products exist
    let p1 = await prisma.product.findFirst({ where: { title: { contains: 'Hing' } } });
    if (!p1) {
      p1 = await prisma.product.create({
        data: { title: 'Test Pure Hathras Hing 50g', price: 250, category: 'Hing', image: '/img/hing.jpg' }
      });
    }

    let p2 = await prisma.product.findFirst({ where: { title: { contains: 'Tea' } } });
    if (!p2) {
      p2 = await prisma.product.create({
        data: { title: 'Test Premium Tea 250g', price: 300, category: 'Tea', image: '/img/tea.jpg' }
      });
    }

    // 1. TEST: Percentage Discount with Max Cap
    const offerPct = await prisma.offer.create({
      data: {
        code: 'TEST_PCT_10',
        name: 'Test 10% Off with Cap',
        offerType: 'PERCENTAGE',
        priority: 10,
        discountPercentage: 10,
        maxDiscountPaise: 4000, // Max Rs 40
        minCartValuePaise: 20000 // Min Rs 200
      }
    });

    const res1 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 2, price: 250 }] // Total 500 = 50000 paise. 10% is 5000 paise, but capped at 4000 paise (Rs 40)
    });
    assert(res1.totalDiscountPaise === 4000, 'Percentage discount capped at maxDiscountPaise (4000 paise)');
    assert(res1.finalPayablePaise === 46000, 'Final payable reflects capped discount (46000 paise)');

    // 2. TEST: Flat Discount & Min Cart Value Threshold
    const offerFlat = await prisma.offer.create({
      data: {
        code: 'TEST_FLAT_50',
        name: 'Test Flat Rs 50 Off on Rs 600',
        offerType: 'FLAT',
        priority: 20, // Higher priority than PCT
        discountAmountPaise: 5000,
        minCartValuePaise: 60000 // Min Rs 600
      }
    });

    // Subtotal 500: should NOT qualify for FLAT_50, should fall back to PCT_10
    const res2 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 2, price: 250 }]
    });
    assert(res2.appliedOffers.some(o => o.code === 'TEST_PCT_10'), 'Under min threshold falls back to eligible offer');

    // Subtotal 750: qualifies for FLAT_50 (Rs 50 = 5000 paise > Rs 40 cap of PCT)
    const res3 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 3, price: 250 }]
    });
    assert(res3.appliedOffers.some(o => o.code === 'TEST_FLAT_50'), 'Qualifies for Flat Rs 50 off when min threshold met');
    assert(res3.totalDiscountPaise === 5000, 'Flat discount gives exact 5000 paise saving');

    // 3. TEST: Tiered Cart Offers
    const offerTiered = await prisma.offer.create({
      data: {
        code: 'TEST_TIERED',
        name: 'Test Tiered Savings',
        offerType: 'TIERED',
        priority: 50,
        conditions: {
          create: [{
            conditionType: 'TIER_STEP',
            configJson: JSON.stringify([
              { minPaise: 50000, discountPct: 5 },
              { minPaise: 100000, discountPct: 10 },
              { minPaise: 150000, discountPct: 15 }
            ])
          }]
        }
      }
    });

    // Rs 1000 cart: qualifies for tier 2 (10% = Rs 100 = 10000 paise)
    const res4 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 4, price: 250 }] // 4 * 250 = 1000 = 100000 paise
    });
    assert(res4.totalDiscountPaise === 10000, 'Tiered offer selects correct tier (10% on Rs 1000)');
    assert(res4.nextTier !== null, 'Tiered offer provides next tier suggestion');
    assert(res4.nextTier?.rewardDescription === '15% OFF', 'Next tier target accurately identified as 15% OFF');

    // 4. TEST: Free Gift
    const offerGift = await prisma.offer.create({
      data: {
        code: 'TEST_GIFT',
        name: 'Free Tea with Orders Above Rs 500',
        offerType: 'FREE_GIFT',
        priority: 15,
        minCartValuePaise: 50000,
        gifts: {
          create: [{ productId: p2.id, quantity: 1, isAutoApply: true }]
        }
      }
    });

    const res5 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 3, price: 250 }] // Rs 750
    });
    assert(res5.unlockedGifts.length > 0, 'Free gift unlocked above threshold');
    assert(res5.unlockedGifts[0].productId === p2.id, 'Correct gift product attached');

    // 5. TEST: Free Shipping Rule
    const res6 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 1, price: 200 }], // Rs 200 (< Rs 399)
      shippingState: 'Uttar Pradesh'
    });
    assert(res6.shippingPaise === 7900, 'Standard UP shipping charged below Rs 399');

    const res7 = await engine.evaluate({
      items: [{ productId: p1.id, quantity: 2, price: 250 }], // Rs 500 (> Rs 399)
      shippingState: 'Uttar Pradesh'
    });
    assert(res7.shippingPaise === 0, 'Shipping is free pan-India when subtotal >= Rs 399');

    // Clean up test offers
    await prisma.offerRedemption.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerEvent.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerProduct.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerCondition.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerBundle.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offerGift.deleteMany({ where: { offer: { code: { startsWith: 'TEST_' } } } });
    await prisma.offer.deleteMany({ where: { code: { startsWith: 'TEST_' } } });

  } catch (err: any) {
    console.error('Test Suite encountered error:', err);
    failed++;
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n🏁 Test Results: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
}

runTests();
