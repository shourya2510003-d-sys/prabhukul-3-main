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

  res.json({ message: 'Database seeded successfully!' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
