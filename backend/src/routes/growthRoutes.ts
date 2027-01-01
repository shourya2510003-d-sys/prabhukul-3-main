import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

export function createGrowthRoutes(prisma: PrismaClient) {
  const router = Router();

  // ─────────────────────────────────────────────────────────────
  // CAMPAIGN TIERS & UNLOCKABLE DEALS (PUBLIC & ADMIN)
  // ─────────────────────────────────────────────────────────────

  // GET /api/growth/tiers - List all active tiers and their configured deals
  router.get('/tiers', async (_req: Request, res: Response) => {
    try {
      const tiers = await prisma.campaignTier.findMany({
        where: { isActive: true },
        include: {
          dealProducts: {
            where: { isActive: true },
            include: { product: true }
          }
        },
        orderBy: { tierNumber: 'asc' }
      });
      res.json(tiers);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch tiers', message: error.message });
    }
  });

  // POST /api/growth/admin/tiers - Create or update a tier
  router.post('/admin/tiers', async (req: Request, res: Response) => {
    try {
      const { tierNumber, name, minSubtotalPaise, benefitsDescription, freeShipping, coinsRedeemEligible } = req.body;
      const tier = await prisma.campaignTier.upsert({
        where: { tierNumber: Number(tierNumber) },
        update: {
          name,
          minSubtotalPaise: Number(minSubtotalPaise),
          benefitsDescription,
          freeShipping: Boolean(freeShipping),
          coinsRedeemEligible: Boolean(coinsRedeemEligible)
        },
        create: {
          tierNumber: Number(tierNumber),
          name,
          minSubtotalPaise: Number(minSubtotalPaise),
          benefitsDescription,
          freeShipping: Boolean(freeShipping),
          coinsRedeemEligible: Boolean(coinsRedeemEligible)
        }
      });
      res.json(tier);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to upsert tier', message: error.message });
    }
  });

  // POST /api/growth/admin/deals - Add a promotional deal product to a tier
  router.post('/admin/deals', async (req: Request, res: Response) => {
    try {
      const { tierId, productId, promotionalPricePaise, campaignStock, maxPerCustomer } = req.body;
      
      // Margin floor safety check: fetch product original price
      const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
      if (!product) {
        return res.status(404).json({ error: 'Product not found in catalog' });
      }

      const originalPricePaise = Math.round(product.price * 100);
      const isBelowMarginFloor = Number(promotionalPricePaise) < 100; // Warning below ₹1

      const deal = await prisma.campaignDealProduct.create({
        data: {
          tierId: Number(tierId),
          productId: Number(productId),
          promotionalPricePaise: Number(promotionalPricePaise),
          campaignStock: Number(campaignStock || 100),
          maxPerCustomer: Number(maxPerCustomer || 1),
          maxPerOrder: 1
        },
        include: { product: true }
      });

      res.json({
        success: true,
        deal,
        warning: isBelowMarginFloor ? 'Promotional price is set below standard ₹1 threshold margin floor' : null
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to create deal product', message: error.message });
    }
  });

  // DELETE /api/growth/admin/deals/:id - Remove deal product
  router.delete('/admin/deals/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(String(req.params.id));
      await prisma.campaignDealProduct.delete({ where: { id } });
      res.json({ success: true, message: 'Deal product removed successfully' });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to delete deal product' });
    }
  });

  // ─────────────────────────────────────────────────────────────
  // GOLD COINS WALLET API (AUTHORITATIVE LEDGER)
  // ─────────────────────────────────────────────────────────────

  // GET /api/growth/wallet/:customerId - Get authoritative customer coin balance & history
  router.get('/wallet/:customerId', async (req: Request, res: Response) => {
    try {
      const customerId = parseInt(String(req.params.customerId));
      let wallet = await prisma.goldCoinWallet.findUnique({
        where: { customerId },
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 20
          }
        }
      });

      // Automatically initialize wallet if it doesn't exist
      if (!wallet) {
        wallet = await prisma.goldCoinWallet.create({
          data: {
            customerId,
            balance: 2000, // 2,000 Welcome Coins
            totalEarned: 2000,
            transactions: {
              create: {
                type: 'WELCOME_BONUS',
                coins: 2000,
                description: 'Welcome to Prabhukul Rewards! 2,000 Gold Coins credited.'
              }
            }
          },
          include: {
            transactions: true
          }
        });
      }

      res.json({
        balance: wallet.balance,
        pendingCoins: wallet.pendingCoins,
        totalEarned: wallet.totalEarned,
        totalRedeemed: wallet.totalRedeemed,
        rupeesEquivalent: Math.floor(wallet.balance / 10),
        transactions: wallet.transactions
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch wallet', message: error.message });
    }
  });

  // ─────────────────────────────────────────────────────────────
  // DIGITAL LOYALTY CARD API (5 STAMPS + ₹1,999 SPEND = FREE 2-PACK GIFT)
  // ─────────────────────────────────────────────────────────────

  // GET /api/growth/loyalty/:customerId - Get stamp progress
  router.get('/loyalty/:customerId', async (req: Request, res: Response) => {
    try {
      const customerId = parseInt(String(req.params.customerId));
      let card = await prisma.loyaltyCard.findUnique({
        where: { customerId },
        include: {
          stamps: {
            orderBy: { stampedAt: 'desc' }
          }
        }
      });

      if (!card) {
        card = await prisma.loyaltyCard.create({
          data: { customerId },
          include: { stamps: true }
        });
      }

      const isRewardUnlocked = card.stampsEarned >= 5 && card.cumulativeSpendPaise >= 199900;

      res.json({
        stampsEarned: card.stampsEarned,
        maxStamps: 5,
        cumulativeSpendPaise: card.cumulativeSpendPaise,
        cumulativeSpendRupees: Math.round(card.cumulativeSpendPaise / 100),
        targetSpendPaise: 199900,
        targetSpendRupees: 1999,
        isRewardUnlocked,
        rewardClaimed: card.rewardClaimed,
        remainingStamps: Math.max(0, 5 - card.stampsEarned),
        remainingSpendRupees: Math.max(0, 1999 - Math.round(card.cumulativeSpendPaise / 100)),
        rewardDescription: 'Prabhukul Heritage Premium 2-Pack Gift Box (Shipped Free)'
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch loyalty card', message: error.message });
    }
  });

  // ─────────────────────────────────────────────────────────────
  // REFER & EARN API
  // ─────────────────────────────────────────────────────────────

  // GET /api/growth/referral/:customerId - Get or create unique referral code
  router.get('/referral/:customerId', async (req: Request, res: Response) => {
    try {
      const customerId = parseInt(String(req.params.customerId));
      let referral = await prisma.referralCode.findUnique({
        where: { customerId },
        include: {
          attributions: {
            include: { referredCustomer: true }
          }
        }
      });

      if (!referral) {
        const customer = await prisma.customer.findUnique({ where: { id: customerId } });
        const cleanName = (customer?.name || 'PRABHU').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
        const code = `PK-${cleanName}${Math.floor(1000 + Math.random() * 9000)}`;

        referral = await prisma.referralCode.create({
          data: {
            customerId,
            code
          },
          include: {
            attributions: {
              include: { referredCustomer: true }
            }
          }
        });
      }

      const successfulCount = referral.attributions.filter(a => a.status === 'QUALIFIED' || a.status === 'REWARDED').length;

      res.json({
        referralCode: referral.code,
        shareUrl: `https://prabhukul.com?ref=${referral.code}`,
        whatsappShareText: `Try pure authentic Hathras Hing from Prabhukul! Use my referral code ${referral.code} to get a special discount on your first order: https://prabhukul.com?ref=${referral.code}`,
        totalClicks: referral.totalClicks,
        successfulSignups: referral.successfulSignups,
        qualifiedOrders: successfulCount,
        rewardsEarnedCoins: successfulCount * 500, // 500 Coins per qualified friend
        friends: referral.attributions.map(a => ({
          friendName: a.referredCustomer.name,
          status: a.status,
          date: a.createdAt
        }))
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch referral', message: error.message });
    }
  });

  // POST /api/growth/referral/track-click - Track click on referral link
  router.post('/referral/track-click', async (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      if (!code) return res.status(400).json({ error: 'Code required' });

      await prisma.referralCode.update({
        where: { code: String(code).trim() },
        data: { totalClicks: { increment: 1 } }
      });
      res.json({ success: true });
    } catch (err) {
      res.json({ success: false });
    }
  });

  // ─────────────────────────────────────────────────────────────
  // GROWTH ENGINE ANALYTICS SUMMARY
  // ─────────────────────────────────────────────────────────────

  router.get('/admin/analytics', async (_req: Request, res: Response) => {
    try {
      const totalTiers = await prisma.campaignTier.count();
      const activeDeals = await prisma.campaignDealProduct.count({ where: { isActive: true } });
      const totalWallets = await prisma.goldCoinWallet.count();
      const totalReferrals = await prisma.referralCode.count();
      const totalLoyaltyCards = await prisma.loyaltyCard.count();
      const completedLoyaltyCards = await prisma.loyaltyCard.count({
        where: {
          stampsEarned: { gte: 5 },
          cumulativeSpendPaise: { gte: 199900 }
        }
      });

      res.json({
        totalTiers,
        activeDeals,
        totalWallets,
        totalReferrals,
        totalLoyaltyCards,
        completedLoyaltyCards
      });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch growth analytics' });
    }
  });

  return router;
}
