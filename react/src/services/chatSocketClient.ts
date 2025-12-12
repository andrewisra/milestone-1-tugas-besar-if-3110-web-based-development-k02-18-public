// react/src/services/chatSocketClient.ts
import { io, Socket } from 'socket.io-client';

const FALLBACK_WS_URL =
  typeof window !== 'undefined' ? `${window.location.origin}/chat` : 'http://localhost:3000/chat';

const CHAT_WS_URL = import.meta.env.VITE_CHAT_WS_URL ?? FALLBACK_WS_URL;

let chatSocket: Socket | null = null;

function buildChatSocket() {
  const socket = io(CHAT_WS_URL, {
    withCredentials: true,
    autoConnect: true,
    transports: ['websocket', 'polling'],
    path: '/socket.io',
  });

  socket.on('connect_error', (err) => {
    console.warn('[chat-socket] connect error', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.info('[chat-socket] disconnected', reason);
  });

  return socket;
}

export function getChatSocket(): Socket {
  if (!chatSocket) chatSocket = buildChatSocket();
  return chatSocket;
}

export function closeChatSocket() {
  if (!chatSocket) return;
  chatSocket.removeAllListeners();
  chatSocket.disconnect();
  chatSocket = null;
}
