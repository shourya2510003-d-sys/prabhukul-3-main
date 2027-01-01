import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { OfferEvaluationService } from '../services/OfferEvaluationService';

export function createOfferRoutes(prisma: PrismaClient) {
  const router = Router();
  const evaluationService = new OfferEvaluationService(prisma);

  // ─────────────────────────────────────────────────────────────
  // CUSTOMER / STOREFRONT ENDPOINTS
  // ─────────────────────────────────────────────────────────────

  // POST /api/offers/evaluate - Calculate authoritative discounts & gifts
  router.post('/evaluate', async (req: Request, res: Response) => {
    try {
      const { items, customer, shippingState } = req.body;
      const result = await evaluationService.evaluate({
        items: items || [],
        customer,
        shippingState,
        isAuthoritative: false // Storefront preview mode
      });
      res.json(result);
    } catch (error: any) {
      console.error('Error evaluating offers:', error);
      res.status(500).json({ error: 'Failed to evaluate offers', message: error.message });
    }
  });

  // GET /api/offers/active - List public offers for banner badges & notifications
  router.get('/active', async (_req: Request, res: Response) => {
    try {
      const now = new Date();
      const offers = await prisma.offer.findMany({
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
          bundles: { include: { items: { include: { product: true } } } },
          gifts: { include: { product: true } },
          products: { include: { product: true } }
        },
        orderBy: { priority: 'desc' }
      });

      res.json(offers);
    } catch (error: any) {
      console.error('Error fetching active offers:', error);
      res.status(500).json({ error: 'Failed to fetch active offers' });
    }
  });

  return router;
}

export function createAdminOfferRoutes(prisma: PrismaClient) {
  const router = Router();

  // GET /api/admin/offers - List all offers with search and filters
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { search, type, active } = req.query;
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { code: { contains: String(search), mode: 'insensitive' } }
        ];
      }
      if (type) {
        where.offerType = String(type);
      }
      if (active !== undefined) {
        where.isActive = active === 'true';
      }

      const offers = await prisma.offer.findMany({
        where,
        include: {
          conditions: true,
          rewards: true,
          bundles: { include: { items: { include: { product: true } } } },
          gifts: { include: { product: true } },
          products: { include: { product: true } },
          _count: { select: { redemptions: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json(offers);
    } catch (error: any) {
      console.error('Error fetching admin offers:', error);
      res.status(500).json({ error: 'Failed to fetch offers' });
    }
  });

  // POST /api/admin/offers - Create a new offer
  router.post('/', async (req: Request, res: Response) => {
    try {
      const b = req.body;
      const offer = await prisma.offer.create({
        data: {
          code: (b.code || `OFFER_${Date.now()}`).toUpperCase().trim(),
          name: b.name || 'Special Promotional Offer',
          description: b.description || '',
          offerType: b.offerType || 'PERCENTAGE',
          priority: Number(b.priority) || 10,
          isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
          startDate: b.startDate ? new Date(b.startDate) : null,
          endDate: b.endDate ? new Date(b.endDate) : null,
          minCartValuePaise: Number(b.minCartValuePaise) || (Number(b.minCartValue) * 100) || 0,
          maxDiscountPaise: b.maxDiscountPaise ? Number(b.maxDiscountPaise) : (b.maxDiscount ? Number(b.maxDiscount) * 100 : null),
          discountPercentage: b.discountPercentage ? Number(b.discountPercentage) : null,
          discountAmountPaise: b.discountAmountPaise ? Number(b.discountAmountPaise) : (b.discountAmount ? Number(b.discountAmount) * 100 : null),
          isStackable: Boolean(b.isStackable),
          globalUsageLimit: b.globalUsageLimit ? Number(b.globalUsageLimit) : null,
          perCustomerLimit: b.perCustomerLimit ? Number(b.perCustomerLimit) : 1
        }
      });

      // Handle Tier condition if provided
      if (b.tiers && Array.isArray(b.tiers)) {
        await prisma.offerCondition.create({
          data: {
            offerId: offer.id,
            conditionType: 'TIER_STEP',
            configJson: JSON.stringify(b.tiers)
          }
        });
      }

      // Handle BXGY condition if provided
      if (b.bxgyConfig) {
        await prisma.offerCondition.create({
          data: {
            offerId: offer.id,
            conditionType: 'BXGY',
            configJson: JSON.stringify(b.bxgyConfig)
          }
        });
      }

      // Handle Bundle if provided
      if (b.bundle && b.bundle.items) {
        const bundlePricePaise = Number(b.bundle.bundlePricePaise) || (Number(b.bundle.bundlePrice) * 100) || 0;
        await prisma.offerBundle.create({
          data: {
            offerId: offer.id,
            bundleName: b.bundle.name || `${offer.name} Bundle`,
            bundlePricePaise,
            items: {
              create: b.bundle.items.map((item: any) => ({
                productId: Number(item.productId),
                quantity: Number(item.quantity) || 1
              }))
            }
          }
        });
      }

      // Handle Free Gifts if provided
      if (b.giftProductIds && Array.isArray(b.giftProductIds)) {
        for (const pId of b.giftProductIds) {
          await prisma.offerGift.create({
            data: {
              offerId: offer.id,
              productId: Number(pId),
              quantity: 1,
              isAutoApply: true
            }
          });
        }
      }

      // Log audit event
      await prisma.offerEvent.create({
        data: {
          offerId: offer.id,
          action: 'CREATED',
          adminUser: b.adminUser || 'admin',
          details: `Created offer ${offer.code} (${offer.offerType})`
        }
      });

      res.status(201).json(offer);
    } catch (error: any) {
      console.error('Error creating offer:', error);
      res.status(500).json({ error: 'Failed to create offer', message: error.message });
    }
  });

  // GET /api/admin/offers/:id
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      const offer = await prisma.offer.findUnique({
        where: { id },
        include: {
          conditions: true,
          rewards: true,
          bundles: { include: { items: { include: { product: true } } } },
          gifts: { include: { product: true } },
          products: { include: { product: true } },
          redemptions: { take: 50, orderBy: { createdAt: 'desc' }, include: { order: true, customer: true } },
          events: { orderBy: { createdAt: 'desc' } }
        }
      });

      if (!offer) {
        return res.status(404).json({ error: 'Offer not found' });
      }
      res.json(offer);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch offer' });
    }
  });

  // PUT /api/admin/offers/:id
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      const b = req.body;

      const updated = await prisma.offer.update({
        where: { id },
        data: {
          name: b.name,
          description: b.description,
          priority: b.priority ? Number(b.priority) : undefined,
          isActive: b.isActive !== undefined ? Boolean(b.isActive) : undefined,
          startDate: b.startDate ? new Date(b.startDate) : null,
          endDate: b.endDate ? new Date(b.endDate) : null,
          minCartValuePaise: b.minCartValuePaise !== undefined ? Number(b.minCartValuePaise) : undefined,
          maxDiscountPaise: b.maxDiscountPaise !== undefined ? Number(b.maxDiscountPaise) : undefined,
          discountPercentage: b.discountPercentage !== undefined ? Number(b.discountPercentage) : undefined,
          discountAmountPaise: b.discountAmountPaise !== undefined ? Number(b.discountAmountPaise) : undefined,
          isStackable: b.isStackable !== undefined ? Boolean(b.isStackable) : undefined,
          globalUsageLimit: b.globalUsageLimit !== undefined ? Number(b.globalUsageLimit) : undefined,
          perCustomerLimit: b.perCustomerLimit !== undefined ? Number(b.perCustomerLimit) : undefined
        }
      });

      await prisma.offerEvent.create({
        data: {
          offerId: id,
          action: 'UPDATED',
          adminUser: b.adminUser || 'admin',
          details: `Updated offer parameters`
        }
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to update offer', message: error.message });
    }
  });

  // PATCH /api/admin/offers/:id/status - Quick toggle active/pause
  router.patch('/:id/status', async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      const { isActive } = req.body;
      const updated = await prisma.offer.update({
        where: { id },
        data: { isActive: Boolean(isActive) }
      });

      await prisma.offerEvent.create({
        data: {
          offerId: id,
          action: isActive ? 'ACTIVATED' : 'PAUSED',
          adminUser: 'admin',
          details: `Status set to ${isActive ? 'ACTIVE' : 'PAUSED'}`
        }
      });

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to toggle status' });
    }
  });

  // DELETE /api/admin/offers/:id - Archive offer
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      // Soft-archive by marking inactive and unsetting priority
      const archived = await prisma.offer.update({
        where: { id },
        data: { isActive: false, priority: -1 }
      });
      await prisma.offerEvent.create({
        data: {
          offerId: id,
          action: 'ARCHIVED',
          adminUser: 'admin',
          details: `Offer archived`
        }
      });
      res.json({ success: true, message: 'Offer archived successfully', offer: archived });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to archive offer' });
    }
  });

  // GET /api/admin/offers/analytics/summary
  router.get('/analytics/summary', async (_req: Request, res: Response) => {
    try {
      const totalOffers = await prisma.offer.count();
      const activeOffers = await prisma.offer.count({ where: { isActive: true } });
      const redemptions = await prisma.offerRedemption.findMany();
      const totalRedemptions = redemptions.length;
      const totalDiscountPaise = redemptions.reduce((acc, r) => acc + r.discountPaise, 0);

      res.json({
        totalOffers,
        activeOffers,
        totalRedemptions,
        totalSavingsRupees: Math.round(totalDiscountPaise / 100)
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch analytics' });
    }
  });

  return router;
}
