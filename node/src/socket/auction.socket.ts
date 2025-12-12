import type { Server, Socket, Namespace } from 'socket.io';
import { wsAuthSession } from '../middleware/wsSessionAuth';
import { auctionService } from '../services/AuctionService';
import type { WsUser, WsFeatureFlags } from '../middleware/wsSessionAuth';

const auctionTimers = new Map<number, NodeJS.Timeout>();
const HEARTBEAT_INTERVAL_MS = 15000;
const HEARTBEAT_TIMEOUT_MS = 35000;

const getRoomName = (auctionId: number) => `auction:${auctionId}`;

export function registerAuctionSocket(io: Server) {
  const nsp = io.of('/auction');

  nsp.use(wsAuthSession);

  // Clean up if somehow a store has multiple active auctions (keep earliest)
  auctionService.enforceSingleActivePerStore().catch((err) => {
    console.error('[auction] enforceSingleActivePerStore failed', err);
  });
  // Prime timers for auctions that were already active when server boots
  primeActiveAuctionTimers(nsp);
  // Promote scheduled auctions to active when start_time is reached
  setInterval(() => promoteScheduledAuctions(nsp), 10_000);

  nsp.on('connection', (socket: Socket) => {
    const user = socket.data.user as WsUser | undefined;
    const flags = socket.data.featureFlags as WsFeatureFlags | undefined;

    console.log('auction socket connected', user?.user_id);

    // Heartbeat: emit ping and expect pong to keep connection healthy
    let lastPong = Date.now();
    const heartbeat = setInterval(() => {
      const elapsed = Date.now() - lastPong;
      if (elapsed > HEARTBEAT_TIMEOUT_MS) {
        console.warn('[auction] heartbeat timeout, disconnecting', user?.user_id);
        clearInterval(heartbeat);
        socket.disconnect(true);
        return;
      }
      socket.emit('ping');
    }, HEARTBEAT_INTERVAL_MS);

    socket.on('pong', () => {
      lastPong = Date.now();
    });

    // User Check
    if (!flags?.auction_enabled) {
      socket.emit('error', { message: 'Auction feature disabled for this user.' });
      socket.disconnect();
      return;
    }

    // Client join ke room suatu auction
    // payload: { auctionId: number }
    socket.on('join_auction', async (payload: { auctionId: number }) => {
      try {
        const auctionId = Number(payload?.auctionId);
        if (!auctionId || Number.isNaN(auctionId)) {
          socket.emit('join_error', { message: 'Invalid auction id' });
          return;
        }

        const detail = await auctionService.getAuctionDetail(auctionId);
        if (!detail) {
          socket.emit('join_error', { message: 'Auction not found' });
          return;
        }

        const room = getRoomName(auctionId);
        await socket.join(room);

        const bids = await auctionService.getBidHistory(auctionId, 20, 0);

        socket.emit('auction_state', {
          auction: detail,
          bids,
        });
      } catch (err) {
        console.error('[auction] join_auction error', err);
        socket.emit('join_error', { message: 'Internal server error' });
      }
    });

    // Client melakukan bid
    // payload: { auctionId: number, amount: number }
    socket.on('place_bid', async (payload: { auctionId: number; amount: number }) => {
      if (!user) {
        socket.emit('bid_error', { message: 'UNAUTHENTICATED' });
        return;
      }

      try {
        const auctionId = Number(payload?.auctionId);
        const amount = Number(payload?.amount);

        if (!auctionId || Number.isNaN(auctionId) || !amount || Number.isNaN(amount)) {
          socket.emit('bid_error', { message: 'Invalid bid payload' });
          return;
        }

        const result = await auctionService.placeBid(auctionId, user.user_id, amount);

        // Reset countdown 15 detik setiap ada bid baru
        scheduleAuctionEnd(nsp, auctionId, 15_000);

        // Broadcast ke semua user di room auction tsb
        nsp.to(getRoomName(auctionId)).emit('bid_placed', {
          auction: result.auction,
          bid: result.bid,
        });
      } catch (err: any) {
        console.error('[auction] place_bid error', err);
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Failed to place bid';

        socket.emit('bid_error', { message });
      }
    });

    socket.on('disconnect', () => {
      console.log('auction socket disconnected', user?.user_id);
      clearInterval(heartbeat);
    });
  });
}

async function primeActiveAuctionTimers(nsp: Namespace) {
  try {
    const activeAuctions = await auctionService.getActiveAuctionsForTimers();

    for (const auction of activeAuctions) {
      const endTime = auction.end_time ? new Date(auction.end_time).getTime() : 0;
      if (!endTime) continue; // belum ada bid, belum ada countdown
      const remaining = Math.max(0, endTime - Date.now());
      scheduleAuctionEnd(nsp, auction.auction_id, remaining);
    }
  } catch (err) {
    console.error('[auction] failed to prime timers', err);
  }
}

async function promoteScheduledAuctions(nsp: Namespace) {
  try {
    const due = await auctionService.getDueScheduledAuctions();
    for (const item of due) {
      try {
        const activated = await auctionService.activateAuctionIfAllowed(item.auction_id);
        if (activated) {
          nsp.emit('auction_started', { auction: activated });
        }
      } catch (err) {
        console.error('[auction] activate error', err);
      }
    }
  } catch (err) {
    console.error('[auction] promote scheduled failed', err);
  }
}

function scheduleAuctionEnd(nsp: Namespace, auctionId: number, delayMs: number) {
  const prev = auctionTimers.get(auctionId);
  if (prev) {
    clearTimeout(prev);
  }

  const timer = setTimeout(async () => {
    try {
      const auction = await auctionService.endAuction(auctionId);
      if (!auction) return;

      nsp.to(getRoomName(auctionId)).emit('auction_ended', {
        auction,
      });
    } catch (err) {
      console.error('[auction] auto-end error', err);
    } finally {
      auctionTimers.delete(auctionId);
    }
  }, Math.max(0, delayMs)); // countdown (default 15 detik saat bid, existing auctions use end_time)

  auctionTimers.set(auctionId, timer);
}
