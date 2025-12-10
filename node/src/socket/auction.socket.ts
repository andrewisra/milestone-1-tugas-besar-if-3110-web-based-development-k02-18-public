import type { Server, Socket } from 'socket.io';
import { wsAuthSession } from '../middleware/wsSessionAuth';

export function registerAuctionSocket(io: Server) {
  const nsp = io.of('/auction');

  nsp.use(wsAuthSession);

  nsp.on('connection', (socket: Socket) => {
    const user = socket.data.user; // WsUser
    const flags = socket.data.featureFlags; // WsFeatureFlags

    console.log('auction socket connected', user?.user_id);

    // User Check
    if (!flags?.auction_enabled) {
      socket.emit('error', { message: 'Auction feature disabled for this user.' });
      socket.disconnect();
      return;
    }

    // handler join_auction, place_bid dst
  });
}
