// react/src/services/websocketClient.ts
import { io, Socket } from 'socket.io-client';

const FALLBACK_WS_URL =
  typeof window !== 'undefined' ? `${window.location.origin}/auction` : 'http://localhost:3001/auction';

const AUCTION_WS_URL = import.meta.env.VITE_AUCTION_WS_URL ?? FALLBACK_WS_URL;

let auctionSocket: Socket | null = null;

function buildAuctionSocket() {
  const socket = io(AUCTION_WS_URL, {
    withCredentials: true, // kirim PHP session cookie
    autoConnect: true,
    transports: ['websocket', 'polling'],
    path: '/socket.io',
  });

  socket.on('connect_error', (err) => {
    console.warn('[auction-socket] connect error', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.info('[auction-socket] disconnected', reason);
  });

  // Respond to server heartbeat to keep the connection alive
  socket.on('ping', () => {
    socket.emit('pong');
  });

  return socket;
}

export function getAuctionSocket(): Socket {
  if (!auctionSocket) {
    auctionSocket = buildAuctionSocket();
  }
  return auctionSocket;
}

export function closeAuctionSocket() {
  if (!auctionSocket) return;
  auctionSocket.removeAllListeners();
  auctionSocket.disconnect();
  auctionSocket = null;
}
