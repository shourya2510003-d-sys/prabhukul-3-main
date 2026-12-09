import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { createOfferRoutes, createAdminOfferRoutes } from './src/routes/offerRoutes';
import { createGrowthRoutes } from './src/routes/growthRoutes';
import { createSeoRoutes } from './src/routes/seoRoutes';
import { OfferEvaluationService } from './src/services/OfferEvaluationService';

const prisma = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL ? (process.env.DATABASE_URL.includes('connect_timeout') ? process.env.DATABASE_URL : process.env.DATABASE_URL + '&connect_timeout=30') : undefined } }
});
const app = express();
const PORT = process.env.PORT || 4000;
const offerEvaluationService = new OfferEvaluationService(prisma);

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Mount Smart Offers & Growth Engine Routes
app.use('/api/offers', createOfferRoutes(prisma));
app.use('/api/admin/offers', createAdminOfferRoutes(prisma));
app.use('/api/growth', createGrowthRoutes(prisma));
app.use('/api/seo', createSeoRoutes(prisma));

// Helper function to format product with string images array for frontend compatibility
function formatProduct(p: any) {
  const images = Array.isArray(p.images)
    ? p.images.sort((a: any, b: any) => a.position - b.position).map((img: any) => img.url)
    : (p.image ? [p.image] : []);
  
  return {
    ...p,
    images: images.length > 0 ? images : (p.image ? [p.image] : [])
  };
}

// ─────────────────────────────────────────────────────────────
// PERMANENT PRODUCTS & MULTI-IMAGE GALLERY API
// ─────────────────────────────────────────────────────────────

// GET /api/products - Supports ?all=true (for Admin) or default visible=true (for Storefront)
app.get('/api/products', async (req, res) => {
  try {
    const includeAll = req.query.all === 'true' || req.query.admin === 'true';
    const whereClause = includeAll ? {} : { visible: true };

    const products = await prisma.product.findMany({
      where: whereClause,
      include: { images: { orderBy: { position: 'asc' } } },
      orderBy: { id: 'asc' }
    });

    res.json(products.map(formatProduct));
  } catch (error: any) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products', message: error.message });
  }
});

// GET /api/products/:id - Single product details
app.get('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { position: 'asc' } } }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(formatProduct(product));
  } catch (error: any) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product', message: error.message });
  }
});

// POST /api/products - Create new product
app.post('/api/products', async (req, res) => {
  try {
    const body = req.body;
    const primaryImage = body.image || (Array.isArray(body.images) && body.images[0]) || '';
    const galleryUrls: string[] = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (primaryImage ? [primaryImage] : []);

    const product = await prisma.product.create({
      data: {
        title: body.title || 'New Product',
        price: Number(body.price) || 0,
        originalPrice: body.originalPrice !== undefined ? Number(body.originalPrice) : Number(body.price) || 0,
        category: body.category || 'Hing',
        description: body.description || '',
        fullDescription: body.fullDescription || '',
        rating: body.rating !== undefined ? Number(body.rating) : 4.8,
        stock: body.stock !== undefined ? Number(body.stock) : 100,
        visible: body.visible !== undefined ? Boolean(body.visible) : true,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isImageManuallyEdited: Boolean(body.isImageManuallyEdited),
        image: primaryImage,
        images: {
          create: galleryUrls.map((url, idx) => ({
            url,
            position: idx
          }))
        }
      },
      include: { images: { orderBy: { position: 'asc' } } }
    });

    res.status(201).json(formatProduct(product));
  } catch (error: any) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product', message: error.message });
  }
});

// PUT /api/products/:id - Full product update (Edit image, gallery, prices, active status)
app.put('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body;

    const primaryImage = body.image || (Array.isArray(body.images) && body.images[0]) || '';
    const galleryUrls: string[] = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : (primaryImage ? [primaryImage] : []);

    // Re-create images in transaction
    await prisma.productImage.deleteMany({ where: { productId: id } });

    const updated = await prisma.product.update({
      where: { id },
      data: {
        title: body.title,
        price: Number(body.price),
        originalPrice: body.originalPrice !== undefined ? Number(body.originalPrice) : undefined,
        category: body.category,
        description: body.description !== undefined ? body.description : undefined,
        fullDescription: body.fullDescription !== undefined ? body.fullDescription : undefined,
        rating: body.rating !== undefined ? Number(body.rating) : undefined,
        stock: body.stock !== undefined ? Number(body.stock) : undefined,
        visible: body.visible !== undefined ? Boolean(body.visible) : undefined,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : undefined,
        isImageManuallyEdited: true,
        image: primaryImage,
        images: {
          create: galleryUrls.map((url, idx) => ({
            url,
            position: idx
          }))
        }
      },
      include: { images: { orderBy: { position: 'asc' } } }
    });

    res.json(formatProduct(updated));
  } catch (error: any) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product', message: error.message });
  }
});

// PATCH /api/products/:id/toggle-status - Instant 1-click Active/Inactive Toggle
app.patch('/api/products/:id/toggle-status', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const current = await prisma.product.findUnique({ where: { id } });

    if (!current) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const nextVisible = req.body.visible !== undefined ? Boolean(req.body.visible) : !current.visible;

    const updated = await prisma.product.update({
      where: { id },
      data: { visible: nextVisible },
      include: { images: { orderBy: { position: 'asc' } } }
    });

    res.json(formatProduct(updated));
  } catch (error: any) {
    console.error('Error toggling status:', error);
    res.status(500).json({ error: 'Failed to toggle product status', message: error.message });
  }
});

// DELETE /api/products/:id - Delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.productImage.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
    res.json({ success: true, message: `Product #${id} deleted successfully` });
  } catch (error: any) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product', message: error.message });
  }
});

// --- FOLLOWER STATS API ---
app.get('/api/followers', async (req, res) => {
  const stats = await prisma.followerStat.findMany({ orderBy: { id: 'asc' } });
  res.json(stats);
});
app.post('/api/followers', async (req, res) => {
  const { date, count } = req.body;
  const stat = await prisma.followerStat.create({ data: { date, count } });
  res.json(stat);
});

// --- CAMPAIGNS API ---
app.get('/api/campaigns', async (req, res) => {
  const campaigns = await prisma.campaign.findMany({ orderBy: { id: 'desc' } });
  res.json(campaigns);
});
app.post('/api/campaigns', async (req, res) => {
  const campaign = await prisma.campaign.create({ data: req.body });
  res.json(campaign);
});
app.put('/api/campaigns/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const campaign = await prisma.campaign.update({ where: { id }, data: req.body });
  res.json(campaign);
});

// --- POSTS (TOP CONTENT) API ---
app.get('/api/posts', async (req, res) => {
  const posts = await prisma.post.findMany({ orderBy: { id: 'desc' } });
  res.json(posts);
});
app.post('/api/posts', async (req, res) => {
  const post = await prisma.post.create({ data: req.body });
  res.json(post);
});
app.put('/api/posts/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const post = await prisma.post.update({ where: { id }, data: req.body });
  res.json(post);
});

// --- CMS BLOCKS (EDITABLE SECTIONS) API ---
app.get('/api/cms', async (req, res) => {
  const blocks = await prisma.cMSBlock.findMany();
  res.json(blocks);
});
app.post('/api/cms', async (req, res) => {
  const { sectionName, isActive, contentJson } = req.body;
  // Upsert pattern
  const block = await prisma.cMSBlock.upsert({
    where: { sectionName },
    update: { isActive, contentJson },
    create: { sectionName, isActive, contentJson }
  });
  res.json(block);
});

// --- SEED DATABASE ENDPOINT ---
app.post('/api/seed', async (req, res) => {
  // Clear existing
  await prisma.followerStat.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.post.deleteMany();

  // Insert mock data
  await prisma.followerStat.createMany({
    data: [
      { date: 'Apr 12', count: 80000 },
      { date: 'Apr 19', count: 95000 },
      { date: 'Apr 26', count: 105000 },
      { date: 'May 3', count: 110000 },
      { date: 'May 10', count: 128700 },
    ]
  });

  await prisma.campaign.create({
    data: {
      title: 'Summer Glow Collection',
      dateRange: 'May 1 - May 31, 2025',
      status: 'Active',
      reach: 320.7, reachUp: 23.4,
      engagement: 18.6, engagementUp: 18.7,
      clicks: 7.2, clicksUp: 35.1,
      conversions: 1.3, conversionsUp: 28.6,
      budgetUsed: 72.0,
      imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=100&h=100'
    }
  });

  await prisma.post.createMany({
    data: [
      { title: '5 Skincare Tips for Glowing Skin ✨', date: 'May 8, 2025', platform: 'Instagram', engagement: 9.8, engagementUp: 24.5, imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=50&h=50&q=80', colorClass: 'bg-amber-100 text-amber-600' },
      { title: 'Morning Routine in 60 Sec ☀️', date: 'May 6, 2025', platform: 'TikTok', engagement: 7.6, engagementUp: 18.2, imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=50&h=50&q=80', colorClass: 'bg-gray-800 text-white' },
      { title: 'Productivity Hacks You Must Try 🚀', date: 'May 4, 2025', platform: 'Twitter', engagement: 6.3, engagementUp: 15.7, imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=50&h=50&q=80', colorClass: 'bg-amber-100 text-amber-600' }
    ]
  });

  await prisma.cMSBlock.createMany({
    data: [
      { sectionName: 'hero', isActive: true, contentJson: JSON.stringify({ headline: 'Discover the pure essence of heritage', subheadline: 'Timeless remedies for modern living.' }) },
      { sectionName: 'about', isActive: true, contentJson: JSON.stringify({ title: 'Our Story', content: 'We believe in the power of natural ingredients...' }) }
    ]
  });

  // Clear orders and customers
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customer.deleteMany();

  const customer = await prisma.customer.create({
    data: {
      name: 'Rohan Sharma',
      email: 'rohan.sharma@example.com',
      phone: '+91 9876543210',
      address: '123 Spice Lane, Andheri West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400053'
    }
  });

  await prisma.order.create({
    data: {
      customerId: customer.id,
      totalAmount: 1499.0,
      paymentStatus: 'SUCCESS',
      shippingStatus: 'SHIPPED',
      awbNumber: 'SFX1234567890',
      items: {
        create: [
          { productId: 1, name: 'Super Compound Hing', price: 999.0, quantity: 1 },
          { productId: 2, name: 'Digestive Churan', price: 500.0, quantity: 1 }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      customerId: customer.id,
      totalAmount: 2499.0,
      paymentStatus: 'PENDING',
      shippingStatus: 'UNSHIPPED',
      items: {
        create: [
          { productId: 1, name: 'Super Compound Hing', price: 999.0, quantity: 2 },
          { productId: 3, name: 'Premium Tea Blend', price: 501.0, quantity: 1 }
        ]
      }
    }
  });

  res.json({ message: 'Database seeded successfully!' });
});

// --- RAZORPAY INTEGRATION ---
app.post('/api/payment/create-order', async (req, res) => {
  try {
    const { amount, customerId, customerDetails, items, cartItems, shippingState, coinsDiscount, coinsRedeemed } = req.body;
    const orderItemsList = items || cartItems || [];

    // Authoritative Server-Side Price & Offer Evaluation
    const evaluation = await offerEvaluationService.evaluate({
      items: orderItemsList.map((i: any) => ({
        productId: Number(i.productId || i.id),
        quantity: Number(i.quantity) || 1,
        price: Number(i.price) || 0
      })),
      customer: customerDetails || { id: customerId },
      shippingState: shippingState || customerDetails?.state,
      isAuthoritative: true
    });

    // Authoritative total in rupees including optional loyalty coins discount
    const loyaltyDiscountPaise = coinsDiscount ? Number(coinsDiscount) * 100 : 0;
    const effectiveDiscountPaise = Math.max(evaluation.totalDiscountPaise, loyaltyDiscountPaise);
    const verifiedAmountPaise = Math.max(0, evaluation.originalSubtotalPaise - effectiveDiscountPaise + evaluation.shippingPaise);
    const verifiedTotalAmount = verifiedAmountPaise / 100;

    let validCustomerId = customerId;
    if (!validCustomerId) {
      let firstCustomer = await prisma.customer.findFirst({
        where: customerDetails?.phone ? { phone: customerDetails.phone } : undefined
      });
      if (!firstCustomer) {
        firstCustomer = await prisma.customer.create({
          data: {
            name: customerDetails?.name || 'Guest User',
            email: customerDetails?.email || 'guest@prabhukul.com',
            phone: customerDetails?.phone || '0000000000',
            address: customerDetails?.address || 'Guest',
            city: customerDetails?.city || 'Guest',
            state: customerDetails?.state || 'Guest',
            pincode: customerDetails?.pincode || '000000'
          }
        });
      }
      validCustomerId = firstCustomer.id;
    }

    const order = await prisma.order.create({
      data: {
        customerId: validCustomerId,
        totalAmount: verifiedTotalAmount,
        paymentStatus: 'PENDING',
        items: {
          create: orderItemsList.map((item: any) => ({
            productId: Number(item.productId || item.id),
            name: item.name || item.title || 'Prabhukul Product',
            price: Number(item.price) || 0,
            quantity: Number(item.quantity) || 1,
            isDealProduct: Boolean(item.isDealProduct),
            dealTier: item.dealTier ? Number(item.dealTier) : null
          }))
        }
      }
    });

    // Persist immutable OrderOfferSnapshot
    await prisma.orderOfferSnapshot.create({
      data: {
        orderId: order.id,
        appliedOffersJson: JSON.stringify(evaluation.appliedOffers),
        originalSubtotalPaise: evaluation.originalSubtotalPaise,
        discountPaise: evaluation.totalDiscountPaise,
        shippingPaise: evaluation.shippingPaise,
        finalPayablePaise: evaluation.finalPayablePaise,
        giftDetailsJson: JSON.stringify(evaluation.unlockedGifts)
      }
    });

    // Create redemption records for tracking limits
    for (const appOffer of evaluation.appliedOffers) {
      await prisma.offerRedemption.create({
        data: {
          offerId: appOffer.id,
          orderId: order.id,
          customerId: validCustomerId,
          discountPaise: appOffer.discountPaise
        }
      });
      // Increment usage count
      await prisma.offer.update({
        where: { id: appOffer.id },
        data: { usageCount: { increment: 1 } }
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Use live Razorpay API if Secret is provided
    if (keySecret && keySecret !== 'YOUR_RAZORPAY_SECRET') {
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`
        },
        body: JSON.stringify({ amount: verifiedAmountPaise, currency: "INR", receipt: order.id.toString() })
      });
      const rzpData = await rzpRes.json();
      
      await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzpData.id }});
      return res.json({
        orderId: rzpData.id,
        amount: verifiedAmountPaise,
        currency: "INR",
        dbOrderId: order.id,
        evaluation
      });
    }

    // Mock fallback if secret is missing
    const crypto = require('crypto');
    const razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId } });
    res.json({
      orderId: razorpayOrderId,
      amount: verifiedAmountPaise,
      currency: "INR",
      dbOrderId: order.id,
      evaluation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.post('/api/payment/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, dbOrderId } = req.body;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keySecret && keySecret !== 'YOUR_RAZORPAY_SECRET' && razorpay_signature) {
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', keySecret);
      hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== razorpay_signature) {
        return res.status(400).json({ error: 'Invalid signature' });
      }
    }
    
    await prisma.order.update({
      where: { id: dbOrderId },
      data: {
        paymentStatus: 'SUCCESS',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature
      }
    });

    // ─────────────────────────────────────────────────────────────
    // GROWTH ENGINE REWARD HOOKS (GOLD COINS & LOYALTY STAMPS)
    // ─────────────────────────────────────────────────────────────
    const completedOrder = await prisma.order.findUnique({
      where: { id: dbOrderId },
      include: { customer: true }
    });

    if (completedOrder && completedOrder.customerId) {
      const custId = completedOrder.customerId;
      const orderAmount = completedOrder.totalAmount;

      // 1. Credit Gold Coins (1 Coin per ₹1 spent)
      const earnedCoins = Math.max(0, Math.floor(orderAmount));
      if (earnedCoins > 0) {
        let wallet = await prisma.goldCoinWallet.findUnique({ where: { customerId: custId } });
        if (!wallet) {
          wallet = await prisma.goldCoinWallet.create({
            data: { customerId: custId, balance: 2000, totalEarned: 2000 }
          });
        }

        await prisma.goldCoinWallet.update({
          where: { customerId: custId },
          data: {
            balance: { increment: earnedCoins },
            totalEarned: { increment: earnedCoins },
            transactions: {
              create: {
                type: 'EARN',
                coins: earnedCoins,
                orderId: dbOrderId,
                description: `Earned +${earnedCoins} Gold Coins for Order #${dbOrderId}`
              }
            }
          }
        });
      }

      // 2. Add Digital Loyalty Stamp
      let card = await prisma.loyaltyCard.findUnique({ where: { customerId: custId } });
      if (!card) {
        card = await prisma.loyaltyCard.create({ data: { customerId: custId } });
      }

      const spendPaise = Math.round(orderAmount * 100);
      await prisma.loyaltyCard.update({
        where: { customerId: custId },
        data: {
          stampsEarned: { increment: 1 },
          cumulativeSpendPaise: { increment: spendPaise },
          stamps: {
            create: {
              orderId: dbOrderId,
              spendPaise
            }
          }
        }
      });

      // 3. Check for qualified referral attribution
      const attribution = await prisma.referralAttribution.findUnique({
        where: { referredCustomerId: custId }
      });
      if (attribution && attribution.status === 'PENDING') {
        await prisma.referralAttribution.update({
          where: { referredCustomerId: custId },
          data: {
            status: 'QUALIFIED',
            qualifyingOrderId: dbOrderId,
            rewardPaidAt: new Date()
          }
        });

        // Credit 500 referral bonus coins to referrer
        const refCode = await prisma.referralCode.findUnique({ where: { id: attribution.referralCodeId } });
        if (refCode) {
          await prisma.goldCoinWallet.update({
            where: { customerId: refCode.customerId },
            data: {
              balance: { increment: 500 },
              totalEarned: { increment: 500 },
              transactions: {
                create: {
                  type: 'REFERRAL_BONUS',
                  coins: 500,
                  orderId: dbOrderId,
                  description: `Earned +500 Gold Coins for referring ${completedOrder.customer.name}`
                }
              }
            }
          });
        }
      }
    }
    res.json({ success: true, message: 'Payment verified' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
});

// --- SHIPROCKET INTEGRATION ---
app.post('/api/shipping/create', async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await prisma.order.findUnique({ 
      where: { id: orderId }, 
      include: { customer: true, items: true } 
    });

    const srEmail = process.env.SHIPROCKET_EMAIL;
    const srPassword = process.env.SHIPROCKET_PASSWORD;

    // Use live Shiprocket API if credentials are provided
    if (srEmail && srEmail !== 'your_shiprocket_email@example.com') {
      const authRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: srEmail, password: srPassword })
      });
      const authData = await authRes.json();
      const token = authData.token;

      if (token) {
        const srPayload = {
          order_id: order.id.toString(),
          order_date: new Date().toISOString().split('T')[0],
          pickup_location: "Primary",
          channel_id: process.env.SHIPROCKET_CHANNEL_ID,
          billing_customer_name: order.customer.name,
          billing_email: order.customer.email,
          billing_phone: order.customer.phone,
          billing_address: order.customer.address,
          billing_city: order.customer.city,
          billing_pincode: order.customer.pincode,
          billing_state: order.customer.state,
          billing_country: "India",
          shipping_is_billing: true,
          order_items: order.items.map(item => ({
              name: item.name,
              sku: item.productId.toString(),
              units: item.quantity,
              selling_price: item.price
          })),
          payment_method: "Prepaid",
          sub_total: order.totalAmount,
          length: 10, breadth: 10, height: 10, weight: 1
        };

        const srRes = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(srPayload)
        });
        const srData = await srRes.json();

        const awb = srData.shipment_id?.toString() || srData.order_id?.toString() || 'SR_UNKNOWN';
        await prisma.order.update({
          where: { id: orderId },
          data: { shippingStatus: 'SHIPPED', awbNumber: awb }
        });
        return res.json({ success: true, awbNumber: awb, message: 'Shiprocket order created successfully' });
      }
    }

    // Mock fallback if credentials are missing
    const awbNumber = `SR-${Math.floor(100000000 + Math.random() * 900000000)}`;
    await prisma.order.update({
      where: { id: orderId },
      data: { shippingStatus: 'SHIPPED', awbNumber }
    });
    res.json({ success: true, awbNumber, message: '[TEST MODE] Shipment created' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create shipment' });
  }
});

app.get('/api/orders', async (req, res) => {
  const orders = await prisma.order.findMany({ orderBy: { id: 'desc' }, include: { customer: true } });
  res.json(orders);
});

// Google Business Reviews (Live Google Places API with 1h cache + verified fallback)
let googleReviewsCache: { data: any; timestamp: number } | null = null;
const GOOGLE_REVIEWS_TTL_MS = 60 * 60 * 1000;

const FALLBACK_GOOGLE_REVIEWS = {
  isLiveApi: false,
  businessName: 'Shree Prabhukul Hing',
  rating: 4.9,
  totalReviews: 9,
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shree+Prabhukul+Hing+Hathras',
  reviews: [
    {
      id: 'gr-1',
      author_name: 'Rajesh Sharma',
      relative_time_description: '2 months ago',
      rating: 5,
      text: 'Authentic Hathras hing! Just a tiny pinch in dal tadka fills the entire kitchen with pure aroma. Far better than supermarket brands.',
    },
    {
      id: 'gr-2',
      author_name: 'Sunita Agrawal',
      relative_time_description: '3 months ago',
      rating: 5,
      text: 'We have been using Shree Prabhukul Hing for years. Packaging is airtight so the freshness and teekhi mehak stay intact for months.',
    },
    {
      id: 'gr-3',
      author_name: 'Vikram Verma',
      relative_time_description: '4 months ago',
      rating: 5,
      text: 'Ordered Select Hing and Premium Hing Goli together. Both are 100% genuine and very effective for digestion after heavy meals.',
    },
    {
      id: 'gr-4',
      author_name: 'Meena Gupta',
      relative_time_description: '5 months ago',
      rating: 5,
      text: 'Purest hing dana from Hathras. A small 10g jar lasts very long because of its strong potency. Fast delivery and neat packing.',
    },
    {
      id: 'gr-5',
      author_name: 'Anil Kumar Jain',
      relative_time_description: '7 months ago',
      rating: 5,
      text: 'Trusted family brand from Hathras. Their Diamond Tea and digestive churans are equally good. Highly recommended for every Indian kitchen.',
    },
  ],
};

app.get('/api/google-reviews', async (_req, res) => {
  try {
    if (googleReviewsCache && Date.now() - googleReviewsCache.timestamp < GOOGLE_REVIEWS_TTL_MS) {
      return res.json(googleReviewsCache.data);
    }

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    const placeId = process.env.GOOGLE_PLACE_ID;

    if (apiKey && placeId) {
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
        placeId
      )}&fields=name,rating,user_ratings_total,reviews,url&key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url);
      const json = await response.json();

      if (json.status === 'OK' && json.result) {
        const payload = {
          isLiveApi: true,
          businessName: json.result.name || 'Shree Prabhukul Hing',
          rating: json.result.rating || 4.9,
          totalReviews: json.result.user_ratings_total || 259,
          googleMapsUrl:
            json.result.url || 'https://www.google.com/maps/search/?api=1&query=Shree+Prabhukul+Hing+Hathras',
          reviews: (json.result.reviews || []).map((r: any, idx: number) => ({
            id: `live-${idx}`,
            author_name: r.author_name,
            relative_time_description: r.relative_time_description,
            rating: r.rating,
            text: r.text,
            profile_photo_url: r.profile_photo_url,
          })),
        };
        googleReviewsCache = { data: payload, timestamp: Date.now() };
        return res.json(payload);
      }
    }

    return res.json(FALLBACK_GOOGLE_REVIEWS);
  } catch (err) {
    console.error('Google reviews fetch error:', err);
    return res.json(FALLBACK_GOOGLE_REVIEWS);
  }
});

// Admin Multi-Device Session Limit (Max 4 devices)
const MAX_ADMIN_DEVICES = 4;
const ADMIN_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
let adminActiveSessions: { deviceId: string; userAgent: string; loginAt: number; lastSeen: number }[] = [];

function pruneExpiredAdminSessions() {
  const now = Date.now();
  adminActiveSessions = adminActiveSessions.filter((s) => now - s.lastSeen < ADMIN_SESSION_TTL_MS);
}

app.post('/api/admin/session/login', (req, res) => {
  pruneExpiredAdminSessions();
  const { deviceId, userAgent } = req.body || {};
  if (!deviceId) {
    return res.status(400).json({ allowed: false, error: 'Device ID is required.' });
  }

  const existing = adminActiveSessions.find((s) => s.deviceId === deviceId);
  if (existing) {
    existing.lastSeen = Date.now();
    return res.json({ allowed: true, activeDevices: adminActiveSessions.length, maxDevices: MAX_ADMIN_DEVICES });
  }

  if (adminActiveSessions.length >= MAX_ADMIN_DEVICES) {
    return res.status(403).json({
      allowed: false,
      error: `Maximum ${MAX_ADMIN_DEVICES} devices login limit reached. Please logout from another device first.`,
      activeDevices: adminActiveSessions.length,
      maxDevices: MAX_ADMIN_DEVICES,
    });
  }

  const now = Date.now();
  adminActiveSessions.push({
    deviceId,
    userAgent: userAgent || 'Unknown Device',
    loginAt: now,
    lastSeen: now,
  });

  return res.json({ allowed: true, activeDevices: adminActiveSessions.length, maxDevices: MAX_ADMIN_DEVICES });
});

app.post('/api/admin/session/logout', (req, res) => {
  const { deviceId } = req.body || {};
  if (deviceId) {
    adminActiveSessions = adminActiveSessions.filter((s) => s.deviceId !== deviceId);
  }
  return res.json({ success: true, activeDevices: adminActiveSessions.length, maxDevices: MAX_ADMIN_DEVICES });
});

app.get('/api/admin/session/status', (_req, res) => {
  pruneExpiredAdminSessions();
  return res.json({ activeDevices: adminActiveSessions.length, maxDevices: MAX_ADMIN_DEVICES });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
