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
        COUNT(DISTINCT b.bidder_id) AS bidders_count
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
        s.store_name,
        (
          SELECT COUNT(DISTINCT b.bidder_id) 
          FROM auction_bids b 
          WHERE b.auction_id = a.auction_id
        ) AS bidders_count
      FROM auctions a
      JOIN product p ON a.product_id = p.product_id
      JOIN store   s ON p.store_id   = s.store_id
      WHERE a.auction_id = ?
      `,
      [auctionId]
    );

    if ((rows as any).length === 0) return null;
    const row = (rows as any)[0];

    if (row.status === 'active' && !row.end_time) {
      const fallbackEnd = new Date(Date.now() + 15_000);
      await pool.query(
        `
        UPDATE auctions
        SET end_time = ?
        WHERE auction_id = ?
        `,
        [fallbackEnd, auctionId]
      );
      row.end_time = fallbackEnd;
    }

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
      bidders_count: row.bidders_count ?? 0,
      product_description: row.product_description,
      product_stock: row.product_stock,
    };
  }

  async getBidCount(auctionId: number): Promise<{ totalBids: number; totalBidders: number }> {
    const [[row]]: any = await pool.query(
      `
      SELECT 
        COUNT(*) AS totalBids,
        COUNT(DISTINCT bidder_id) AS totalBidders
      FROM auction_bids
      WHERE auction_id = ?
      `,
      [auctionId]
    );

    return {
      totalBids: Number(row?.totalBids ?? 0),
      totalBidders: Number(row?.totalBidders ?? 0),
    };
  }

  async createAuction(
    sellerId: number,
    payload: {
      productId: number;
      quantity: number;
      startingPrice: number;
      minIncrement: number;
      startTime: Date;
    }
  ): Promise<AuctionDetail> {
    const { productId, quantity, startingPrice, minIncrement, startTime } = payload;
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [productRows] = await conn.query(
        `
        SELECT p.product_id, p.stock, p.store_id, s.user_id AS seller_user_id
        FROM product p
        JOIN store s ON p.store_id = s.store_id
        WHERE p.product_id = ?
        FOR UPDATE
        `,
        [productId]
      );

      if ((productRows as any).length === 0) {
        throw new Error('Product not found');
      }

      const product = (productRows as any)[0];
      if (product.seller_user_id !== sellerId) {
        throw new Error('You do not own this product');
      }
      if (quantity < 1 || quantity > product.stock) {
        throw new Error('Invalid quantity');
      }
      if (startingPrice < 1 || minIncrement < 1) {
        throw new Error('Invalid price values');
      }

      const startTs = startTime.getTime();
      const now = Date.now();
      const status: AuctionStatus = startTs > now ? 'scheduled' : 'active';

      if (status === 'active') {
        const [[activeCount]]: any = await conn.query(
          `
          SELECT COUNT(*) AS cnt
          FROM auctions a
          JOIN product p ON a.product_id = p.product_id
          WHERE p.store_id = ?
            AND a.status = 'active'
          FOR UPDATE
          `,
          [product.store_id]
        );

        if (Number(activeCount?.cnt ?? 0) > 0) {
          throw new Error('Store already has an active auction');
        }
      }

      const endTime = status === 'active' ? new Date(Date.now() + 15_000) : null;

      const [insertResult] = await conn.query(
        `
        INSERT INTO auctions
          (product_id, starting_price, current_price, min_increment, quantity, start_time, end_time, status, winner_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
        `,
        [productId, startingPrice, startingPrice, minIncrement, quantity, new Date(startTs), endTime, status]
      );

      const auctionId = (insertResult as any).insertId as number;
      await conn.commit();

      const detail = await this.getAuctionDetail(auctionId);
      if (!detail) {
        throw new Error('Auction not found after creation');
      }

      return detail;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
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


  async placeBid(
    auctionId: number,
    bidderId: number,
    bidAmount: number
  ): Promise<{ auction: AuctionDetail; bid: Bid }> {
    const conn = await pool.getConnection();
    let bidId: number | null = null;
    let bidderName = '';

    try {
      await conn.beginTransaction();

      // Ambil data user (cek role & nama)
      const [userRows] = await conn.query(
        `
        SELECT user_id, name, role, balance, address
        FROM users
        WHERE user_id = ?
        FOR UPDATE
        `,
        [bidderId]
      );

      if ((userRows as any).length === 0) {
        throw new Error('User not found');
      }

      const user = (userRows as any)[0];

      if (user.role !== 'BUYER') {
        throw new Error('Only BUYER can place bids');
      }

      bidderName = user.name;

      // Ambil data auction + product (lock row supaya konsisten)
      const [auctionRows] = await conn.query(
        `
        SELECT
          a.*,
          p.store_id       AS store_id,
          p.stock          AS product_stock
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        WHERE a.auction_id = ?
        FOR UPDATE
        `,
        [auctionId]
      );

      if ((auctionRows as any).length === 0) {
        throw new Error('Auction not found');
      }

      const auction = (auctionRows as any)[0];

      if (auction.status !== 'active') {
        throw new Error('Auction is not active');
      }

      const nowTs = Date.now();
      const startTs = new Date(auction.start_time).getTime();
      if (startTs > nowTs) {
        throw new Error('Auction has not started');
      }

      const currentPrice = auction.current_price ?? auction.starting_price;
      const previousWinnerId = auction.winner_id as number | null;
      const previousWinningAmount = currentPrice;
      const minRequiredBid =
        Math.max(currentPrice, auction.starting_price) + auction.min_increment;

      if (bidAmount < minRequiredBid) {
        throw new Error(
          `Bid too low. Minimum bid is ${minRequiredBid}`
        );
      }

      const amountToDeduct =
        previousWinnerId === bidderId
          ? bidAmount - previousWinningAmount
          : bidAmount;

      if (amountToDeduct <= 0) {
        throw new Error('Bid must be higher than current price');
      }

      if (user.balance < amountToDeduct) {
        throw new Error('Insufficient balance');
      }

      const newEndTime = new Date(Date.now() + 15_000); // +15 detik

      // Deduct balance of current bidder
      const [balanceUpdate] = await conn.query(
        `
        UPDATE users
        SET balance = balance - ?
        WHERE user_id = ? AND balance >= ?
        `,
        [amountToDeduct, bidderId, amountToDeduct]
      );

      if ((balanceUpdate as any).affectedRows === 0) {
        throw new Error('Insufficient balance');
      }

      // Insert bid baru
      const [insertResult] = await conn.query(
        `
        INSERT INTO auction_bids (auction_id, bidder_id, bid_amount)
        VALUES (?, ?, ?)
        `,
        [auctionId, bidderId, bidAmount]
      );

      bidId = (insertResult as any).insertId as number;

      // Update auction (price, winner, end_time)
      await conn.query(
        `
        UPDATE auctions
        SET current_price = ?, winner_id = ?, end_time = ?
        WHERE auction_id = ?
        `,
        [bidAmount, bidderId, newEndTime, auctionId]
      );

      // Refund previous highest bidder if exists and different from new winner
      if (previousWinnerId && previousWinnerId !== bidderId) {
        await conn.query(
          `
          UPDATE users
          SET balance = balance + ?
          WHERE user_id = ?
          `,
          [previousWinningAmount, previousWinnerId]
        );
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    if (bidId == null) {
      throw new Error('Failed to place bid');
    }

    // Ambil detail auction setelah update
    const auctionDetail = await this.getAuctionDetail(auctionId);
    if (!auctionDetail) {
      throw new Error('Auction not found after bid');
    }

    const bid: Bid = {
      bid_id: bidId,
      bidder_id: bidderId,
      bidder_name: bidderName,
      bid_amount: bidAmount,
      bid_time: new Date().toISOString(),
    };

    return { auction: auctionDetail, bid };
  }

  async endAuction(auctionId: number): Promise<AuctionDetail | null> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      // Lock row auction + product
      const [auctionRows] = await conn.query(
        `
        SELECT
          a.*,
          p.store_id       AS store_id,
          p.stock          AS product_stock
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        WHERE a.auction_id = ?
        FOR UPDATE
        `,
        [auctionId]
      );

      if ((auctionRows as any).length === 0) {
        await conn.rollback();
        return null;
      }

      const auction = (auctionRows as any)[0];

      if (auction.status === 'ended' || auction.status === 'cancelled') {
        // Sudah selesai, tidak perlu apa-apa lagi.
        await conn.commit();
      } else {
        // Cari highest bid
        const [bidRows] = await conn.query(
          `
          SELECT
            b.bid_id,
            b.bidder_id,
            b.bid_amount,
            b.bid_time,
            u.address AS bidder_address
          FROM auction_bids b
          JOIN users u ON u.user_id = b.bidder_id
          WHERE b.auction_id = ?
          ORDER BY b.bid_amount DESC, b.bid_time ASC
          LIMIT 1
          `,
          [auctionId]
        );

        const now = new Date();

        if ((bidRows as any).length === 0) {
          // Tidak ada bid: hanya set status jadi ended
          await conn.query(
            `
            UPDATE auctions
            SET status = 'ended',
                end_time = ?
            WHERE auction_id = ?
            `,
            [now, auctionId]
          );
        } else {
          const highest = (bidRows as any)[0];

          // Update auction
          await conn.query(
            `
            UPDATE auctions
            SET status = 'ended',
                end_time = ?,
                winner_id = ?,
                current_price = ?
            WHERE auction_id = ?
            `,
            [now, highest.bidder_id, highest.bid_amount, auctionId]
          );

          // Buat order
          const shippingAddress = highest.bidder_address as string;
          const quantity = auction.quantity as number;
          const totalPrice = highest.bid_amount * quantity;

          const [orderResult] = await conn.query(
            `
            INSERT INTO orders (buyer_id, store_id, total_price, shipping_address, status)
            VALUES (?, ?, ?, ?, 'approved')
            `,
            [highest.bidder_id, auction.store_id, totalPrice, shippingAddress]
          );

          const orderId = (orderResult as any).insertId as number;

          await conn.query(
            `
            INSERT INTO order_items (order_id, product_id, quantity, price_at_order, subtotal)
            VALUES (?, ?, ?, ?, ?)
            `,
            [orderId, auction.product_id, quantity, highest.bid_amount, highest.bid_amount * quantity]
          );

          // (Opsional) update stok produk
          await conn.query(
            `
            UPDATE product
            SET stock = GREATEST(stock - ?, 0)
            WHERE product_id = ?
            `,
            [auction.quantity, auction.product_id]
          );
        }

        await conn.commit();
      }
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.getAuctionDetail(auctionId);
  }

  async getActiveAuctionsForTimers(): Promise<Array<{ auction_id: number; end_time: Date | null }>> {
    const [rows] = await pool.query(
      `
      SELECT auction_id, end_time
      FROM auctions
      WHERE status = 'active'
      `
    );

    const parsed = rows as Array<{ auction_id: number; end_time: Date | null }>;

    for (const row of parsed) {
      if (!row.end_time) {
        const fallback = new Date(Date.now() + 15_000);
        await pool.query(
          `
          UPDATE auctions
          SET end_time = ?
          WHERE auction_id = ?
          `,
          [fallback, row.auction_id]
        );
        row.end_time = fallback;
      }
    }

    return parsed;
  }

  async getDueScheduledAuctions(): Promise<Array<{ auction_id: number }>> {
    const [rows] = await pool.query(
      `
      SELECT auction_id
      FROM auctions
      WHERE status = 'scheduled'
        AND start_time <= NOW()
      `
    );
    return rows as Array<{ auction_id: number }>;
  }

  async activateAuctionIfAllowed(auctionId: number): Promise<AuctionDetail | null> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `
        SELECT a.*, p.store_id
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        WHERE a.auction_id = ?
        FOR UPDATE
        `,
        [auctionId]
      );

      if ((rows as any).length === 0) {
        await conn.rollback();
        return null;
      }

      const auction = (rows as any)[0];

      if (auction.status !== 'scheduled') {
        await conn.commit();
        return this.getAuctionDetail(auctionId);
      }

      if (new Date(auction.start_time).getTime() > Date.now()) {
        await conn.commit();
        return null;
      }

      const [activeRows] = await conn.query(
        `
        SELECT COUNT(*) AS cnt
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        WHERE p.store_id = ?
          AND a.status = 'active'
          AND a.auction_id <> ?
        FOR UPDATE
        `,
        [auction.store_id, auctionId]
      );

      const activeCount = (activeRows as any)[0].cnt as number;
      if (activeCount > 0) {
        throw new Error('Store already has an active auction');
      }

      await conn.query(
        `
        UPDATE auctions
        SET status = 'active',
            end_time = ?
        WHERE auction_id = ?
        `,
        [new Date(Date.now() + 15_000), auctionId]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.getAuctionDetail(auctionId);
  }

  async cancelAuctionBySeller(sellerId: number, auctionId: number): Promise<void> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `
        SELECT a.*, p.store_id
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        JOIN store s ON p.store_id = s.store_id
        WHERE a.auction_id = ?
          AND s.user_id = ?
        FOR UPDATE
        `,
        [auctionId, sellerId]
      );

      if ((rows as any).length === 0) {
        throw new Error('Auction not found');
      }

      const auction = (rows as any)[0];

      if (auction.status !== 'active' && auction.status !== 'scheduled') {
        throw new Error('Auction cannot be cancelled');
      }

      const [bidCountRows] = await conn.query(
        `
        SELECT COUNT(*) AS cnt
        FROM auction_bids
        WHERE auction_id = ?
        `,
        [auctionId]
      );
      const bidCount = (bidCountRows as any)[0].cnt as number;
      if (bidCount > 0) {
        throw new Error('Cannot cancel auction with existing bids');
      }

      await conn.query(
        `
        UPDATE auctions
        SET status = 'cancelled',
            end_time = NOW()
        WHERE auction_id = ?
        `,
        [auctionId]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async stopAuctionBySeller(sellerId: number, auctionId: number): Promise<AuctionDetail | null> {
    const conn = await pool.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `
        SELECT a.*, p.store_id
        FROM auctions a
        JOIN product p ON a.product_id = p.product_id
        JOIN store s ON p.store_id = s.store_id
        WHERE a.auction_id = ?
          AND s.user_id = ?
        FOR UPDATE
        `,
        [auctionId, sellerId]
      );

      if ((rows as any).length === 0) {
        throw new Error('Auction not found');
      }

      const auction = (rows as any)[0];
      if (auction.status !== 'active') {
        throw new Error('Auction is not active');
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    // Use existing endAuction logic to finalize and create order if any
    return this.endAuction(auctionId);
  }

  async enforceSingleActivePerStore(): Promise<void> {
    const [rows] = await pool.query(
      `
      SELECT
        a.auction_id,
        a.start_time,
        p.store_id,
        (
          SELECT COUNT(*) FROM auction_bids b WHERE b.auction_id = a.auction_id
        ) AS bid_count
      FROM auctions a
      JOIN product p ON a.product_id = p.product_id
      WHERE a.status = 'active'
      ORDER BY p.store_id, a.start_time ASC
      `
    );

    let currentStore: number | null = null;
    let keepFirst = true;

    for (const row of rows as any[]) {
      if (currentStore !== row.store_id) {
        currentStore = row.store_id;
        keepFirst = true;
      }

      if (keepFirst) {
        keepFirst = false;
        continue;
      }

      // Extra active auction: end if has bid, cancel otherwise
      if (row.bid_count > 0) {
        try {
          await this.endAuction(row.auction_id);
        } catch (err) {
          console.error('[auction] failed to end extra active auction', err);
        }
      } else {
        const conn = await pool.getConnection();
        try {
          await conn.query(
            `
            UPDATE auctions
            SET status = 'cancelled', end_time = NOW()
            WHERE auction_id = ?
            `,
            [row.auction_id]
          );
        } finally {
          conn.release();
        }
      }
    }
  }

}

export const auctionService = new AuctionService();
