const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding products into real database...');

  // Read catalog data
  const catalogPath = path.resolve(__dirname, '../../src/data/catalog.js');
  const catalogContent = fs.readFileSync(catalogPath, 'utf8');
  
  // Extract JSON array
  const jsonMatch = catalogContent.match(/export const products = (\[[\s\S]*?\]);/);
  if (!jsonMatch) {
    throw new Error('Could not find products array in catalog.js');
  }
  const products = JSON.parse(jsonMatch[1]);

  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  for (const p of products) {
    const primaryImg = p.image || (Array.isArray(p.images) && p.images[0]) || '';
    const gallery = Array.isArray(p.images) && p.images.length > 0
      ? p.images
      : (primaryImg ? [primaryImg] : []);

    const created = await prisma.product.create({
      data: {
        id: Number(p.id),
        title: p.title || 'Untitled Product',
        price: Number(p.price) || 0,
        originalPrice: p.originalPrice ? Number(p.originalPrice) : Number(p.price) || 0,
        category: p.category || 'Hing',
        description: p.description || '',
        fullDescription: p.fullDescription || '',
        rating: Number(p.rating) || 4.8,
        stock: p.stock !== undefined ? Number(p.stock) : 100,
        visible: p.visible !== false,
        isFeatured: Boolean(p.isFeatured),
        isBestSeller: Boolean(p.isBestSeller),
        isImageManuallyEdited: Boolean(p.isImageManuallyEdited),
        image: primaryImg,
        images: {
          create: gallery.map((url, idx) => ({
            url,
            position: idx
          }))
        }
      }
    });
    console.log(`✓ Seeded Product #${created.id}: ${created.title} (Active: ${created.visible})`);
  }

  const count = await prisma.product.count();
  console.log(`🎉 Successfully seeded ${count} products into SQLite database!`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
