import { Router } from 'express';
import { auctionService } from '../services/AuctionService';
import { getPagination } from '../utils/pagination';
import { httpSessionAuth } from '../middleware/httpSessionAuth';
import { attachSessionIfPresent, requireAuctionEnabled } from '../middleware/auctionFeature';

const router = Router();

// GET /auction/active or /auction/scheduled (defaults to page 1)
router.get('/:status(active|scheduled)', attachSessionIfPresent, requireAuctionEnabled, async (req, res) => {
  try {
    const status = req.params.status as 'active' | 'scheduled';
    const search = (req.query.search as string) || '';
    const pageSize = parseInt((req.query.pageSize as string) ?? '12', 10);

    const { items, total } = await auctionService.listAuctions({
      status,
      search,
      limit: pageSize,
      offset: 0,
    });

    res.json({
      data: items,
      page: 1,
      pageSize,
      total,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /auction/active/page/:page or /auction/scheduled/page/:page
router.get('/:status(active|scheduled)/page/:page', attachSessionIfPresent, requireAuctionEnabled, async (req, res) => {
  try {
    const status = req.params.status as 'active' | 'scheduled';
    const search = (req.query.search as string) || '';
    const page = parseInt(req.params.page, 10);
    const pageSize = parseInt((req.query.pageSize as string) ?? '12', 10);

    if (isNaN(page) || page < 1) {
      return res.status(400).json({ message: 'Invalid page number' });
    }

    const offset = (page - 1) * pageSize;

    const { items, total } = await auctionService.listAuctions({
      status,
      search,
      limit: pageSize,
      offset,
    });

    res.json({
      data: items,
      page,
      pageSize,
      total,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /auction/:id (numeric ID only)
router.get('/:id(\\d+)', attachSessionIfPresent, requireAuctionEnabled, async (req, res) => {
  try {
    const auctionId = parseInt(req.params.id, 10);
    const detail = await auctionService.getAuctionDetail(auctionId);

    if (!detail) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const limit = parseInt((req.query.limit as string) ?? '10', 10);
    const bids = await auctionService.getBidHistory(auctionId, Number.isFinite(limit) ? limit : 10, 0);
    const bidCount = await auctionService.getBidCount(auctionId);

    res.json({
      auction: detail,
      bids,
      total_bids: bidCount.totalBids,
      total_bidders: bidCount.totalBidders,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /auction/:id/bids?offset=&limit=
router.get('/:id(\\d+)/bids', attachSessionIfPresent, requireAuctionEnabled, async (req, res) => {
  try {
    const auctionId = parseInt(req.params.id, 10);
    const limit = parseInt((req.query.limit as string) ?? '10', 10);
    const offset = parseInt((req.query.offset as string) ?? '0', 10);

    if (isNaN(auctionId)) {
      return res.status(400).json({ message: 'Invalid auction id' });
    }
    if (isNaN(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ message: 'Invalid limit' });
    }
    if (isNaN(offset) || offset < 0) {
      return res.status(400).json({ message: 'Invalid offset' });
    }

    const [bids, bidCount] = await Promise.all([
      auctionService.getBidHistory(auctionId, limit, offset),
      auctionService.getBidCount(auctionId),
    ]);

    res.json({
      data: bids,
      total: bidCount.totalBids,
      totalBidders: bidCount.totalBidders,
      hasMore: offset + bids.length < bidCount.totalBids,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /auction (seller create)
router.post('/', httpSessionAuth, requireAuctionEnabled, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'SELLER') {
      return res.status(403).json({ message: 'FORBIDDEN' });
    }

    const { productId, quantity, startingPrice, minIncrement, startTime } = req.body;

    const parsed = {
      productId: parseInt(productId, 10),
      quantity: parseInt(quantity, 10),
      startingPrice: parseInt(startingPrice, 10),
      minIncrement: parseInt(minIncrement, 10),
      startTime: startTime ? new Date(startTime) : new Date(),
    };

    if (!Number.isFinite(parsed.productId)) {
      return res.status(400).json({ message: 'Invalid productId' });
    }
    if (!Number.isFinite(parsed.quantity) || parsed.quantity < 1) {
      return res.status(400).json({ message: 'Invalid quantity' });
    }
    if (!Number.isFinite(parsed.startingPrice) || parsed.startingPrice < 1) {
      return res.status(400).json({ message: 'Invalid starting price' });
    }
    if (!Number.isFinite(parsed.minIncrement) || parsed.minIncrement < 1) {
      return res.status(400).json({ message: 'Invalid minimum increment' });
    }
    if (Number.isNaN(parsed.startTime.getTime())) {
      return res.status(400).json({ message: 'Invalid start time' });
    }

    const auction = await auctionService.createAuction(req.user.user_id, {
      productId: parsed.productId,
      quantity: parsed.quantity,
      startingPrice: parsed.startingPrice,
      minIncrement: parsed.minIncrement,
      startTime: parsed.startTime,
    });

    res.status(201).json({ auction });
  } catch (err: any) {
    console.error('[auction create]', err);
    res.status(400).json({ message: err.message ?? 'Failed to create auction' });
  }
});

// Seller: cancel auction (only allowed if no bids)
router.post('/:id(\\d+)/cancel', httpSessionAuth, requireAuctionEnabled, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'SELLER') {
      return res.status(403).json({ message: 'FORBIDDEN' });
    }

    const auctionId = parseInt(req.params.id, 10);
    await auctionService.cancelAuctionBySeller(req.user.user_id, auctionId);

    res.json({ message: 'Auction cancelled' });
  } catch (err: any) {
    console.error('[auction cancel]', err);
    res.status(400).json({ message: err.message ?? 'Failed to cancel auction' });
  }
});

// Seller: stop auction (end immediately)
router.post('/:id(\\d+)/stop', httpSessionAuth, requireAuctionEnabled, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'SELLER') {
      return res.status(403).json({ message: 'FORBIDDEN' });
    }

    const auctionId = parseInt(req.params.id, 10);
    const auction = await auctionService.stopAuctionBySeller(req.user.user_id, auctionId);
    if (!auction) return res.status(404).json({ message: 'Auction not found' });

    res.json({ auction });
  } catch (err: any) {
    console.error('[auction stop]', err);
    res.status(400).json({ message: err.message ?? 'Failed to stop auction' });
  }
});

export default router;
