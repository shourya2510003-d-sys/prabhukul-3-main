import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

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
    const { amount, customerId, cartItems } = req.body;
    let validCustomerId = customerId;
    if (!validCustomerId) {
      let firstCustomer = await prisma.customer.findFirst();
      if (!firstCustomer) {
        firstCustomer = await prisma.customer.create({
          data: { name: 'Guest User', email: 'guest@prabhukul.com', phone: '0000000000', address: 'Guest', city: 'Guest', state: 'Guest', pincode: '000000' }
        });
      }
      validCustomerId = firstCustomer.id;
    }

    const order = await prisma.order.create({
      data: {
        customerId: validCustomerId,
        totalAmount: amount,
        paymentStatus: 'PENDING',
      }
    });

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
        body: JSON.stringify({ amount: amount * 100, currency: "INR", receipt: order.id.toString() })
      });
      const rzpData = await rzpRes.json();
      
      await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzpData.id }});
      return res.json({ orderId: rzpData.id, amount: amount * 100, currency: "INR", dbOrderId: order.id });
    }

    // Mock fallback if secret is missing
    const crypto = require('crypto');
    const razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId } });
    res.json({ orderId: razorpayOrderId, amount: amount * 100, currency: "INR", dbOrderId: order.id });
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

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
