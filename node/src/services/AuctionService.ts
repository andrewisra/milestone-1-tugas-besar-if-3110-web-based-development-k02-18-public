import { pool } from '../confg/db';

export type AuctionStatus = 'scheduled' | 'active' | 'ended' | 'cancelled';

export interface AuctionListItem {
  auction_id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  store_id: number;
  store_name: string;
  starting_price: number;
  current_price: number;
  min_increment: number;
  quantity: number;
  start_time: string;
  end_time: string | null;
  status: AuctionStatus;
  bidders_count: number;
}

export interface AuctionDetail extends AuctionListItem {
  product_description: string;
  product_stock: number;
  // bisa tambah winner info dll
}

export interface Bid {
  bid_id: number;
  bidder_id: number;
  bidder_name: string;
  bid_amount: number;
  bid_time: string;
}

class AuctionService {
  async listAuctions(params: {
    status: 'active' | 'scheduled';
    search?: string;
    limit: number;
    offset: number;
  }): Promise<{ items: AuctionListItem[]; total: number }> {
    const { status, search, limit, offset } = params;

    const where: string[] = ['a.status = ?'];
    const vals: any[] = [status];

    if (search) {
      where.push('(p.product_name LIKE ? OR s.store_name LIKE ?)');
      vals.push(`%${search}%`, `%${search}%`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `
      SELECT
        a.auction_id,
        a.product_id,
        p.product_name,
        p.main_image_path AS product_image,
        s.store_id,
        s.store_name,
        a.starting_price,
        a.current_price,
        a.min_increment,
        a.quantity,
        a.start_time,
        a.end_time,
        a.status,
        COUNT(b.bid_id) AS bidders_count
      FROM auctions a
      JOIN product p ON a.product_id = p.product_id
      JOIN store s   ON p.store_id    = s.store_id
      LEFT JOIN auction_bids b ON a.auction_id = b.auction_id
      ${whereSql}
      GROUP BY a.auction_id
      ORDER BY a.start_time ASC
      LIMIT ? OFFSET ?
      `,
      [...vals, limit, offset]
    );

    const [countRows] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM auctions a
      JOIN product p ON a.product_id = p.product_id
      JOIN store s   ON p.store_id    = s.store_id
      ${whereSql}
      `,
      vals
    );

    const total = (countRows as any)[0].total as number;

    return { items: rows as AuctionListItem[], total };
  }

  async getAuctionDetail(auctionId: number): Promise<AuctionDetail | null> {
    const [rows] = await pool.query(
      `
      SELECT
        a.*,
        p.product_name,
        p.description       AS product_description,
        p.stock             AS product_stock,
        p.main_image_path   AS product_image,
        s.store_id,
        s.store_name
      FROM auctions a
      JOIN product p ON a.product_id = p.product_id
      JOIN store   s ON p.store_id   = s.store_id
      WHERE a.auction_id = ?
      `,
      [auctionId]
    );

    if ((rows as any).length === 0) return null;
    const row = (rows as any)[0];

    return {
      auction_id: row.auction_id,
      product_id: row.product_id,
      product_name: row.product_name,
      product_image: row.product_image,
      store_id: row.store_id,
      store_name: row.store_name,
      starting_price: row.starting_price,
      current_price: row.current_price,
      min_increment: row.min_increment,
      quantity: row.quantity,
      start_time: row.start_time,
      end_time: row.end_time,
      status: row.status,
      bidders_count: 0, // bisa dihitung terpisah
      product_description: row.product_description,
      product_stock: row.product_stock,
    };
  }

  async getBidHistory(auctionId: number, limit = 10, offset = 0): Promise<Bid[]> {
    const [rows] = await pool.query(
      `
      SELECT
        b.bid_id,
        b.bidder_id,
        u.name AS bidder_name,
        b.bid_amount,
        b.bid_time
      FROM auction_bids b
      JOIN users u ON b.bidder_id = u.user_id
      WHERE b.auction_id = ?
      ORDER BY b.bid_time DESC
      LIMIT ? OFFSET ?
      `,
      [auctionId, limit, offset]
    );

    return rows as Bid[];
  }

  // nanti kita isi placeBid dan endAuction
}

export const auctionService = new AuctionService();
