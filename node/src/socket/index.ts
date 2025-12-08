// node/src/socket/index.ts
import type { Server } from 'socket.io';
import { registerAuctionSocket } from './auction.socket';
// import { registerChatSocket } from './chat.socket';

export function registerSockets(io: Server) {
  registerAuctionSocket(io);
  // registerChatSocket(io);
}
