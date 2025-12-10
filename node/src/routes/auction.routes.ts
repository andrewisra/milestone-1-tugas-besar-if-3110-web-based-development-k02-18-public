import { Router } from 'express';
import { auctionService } from '../services/AuctionService';
import { getPagination } from '../utils/pagination';

const router = Router();

// GET /auction/active or /auction/scheduled (defaults to page 1)
router.get('/:status(active|scheduled)', async (req, res) => {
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
router.get('/:status(active|scheduled)/page/:page', async (req, res) => {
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
router.get('/:id(\\d+)', async (req, res) => {
  try {
    const auctionId = parseInt(req.params.id, 10);
    const detail = await auctionService.getAuctionDetail(auctionId);

    if (!detail) {
      return res.status(404).json({ message: 'Auction not found' });
    }

    const bids = await auctionService.getBidHistory(auctionId, 10, 0);

    res.json({
      auction: detail,
      bids,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
