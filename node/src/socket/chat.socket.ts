// node/src/socket/chat.socket.ts
import type { Server, Socket } from 'socket.io';
import { wsAuthSession } from '../middleware/wsSessionAuth';
import fetch from 'node-fetch';

export function registerChatSocket(io: Server) {
  const nsp = io.of('/chat');

  // Session/Auth middleware
  nsp.use(wsAuthSession);

  nsp.on('connection', (socket: Socket) => {
    const user = socket.data.user;
    const flags = socket.data.featureFlags;

    if (!user || !flags?.chat_enabled) {
      socket.emit('chat_error', { message: !user ? 'Unauthenticated' : 'Chat feature disabled' });
      socket.disconnect(true);
      return;
    }    socket.on('join_room', async ({ roomId }: { roomId: string }) => {
      if (!roomId) return;
      socket.join(roomId);
      try {
        const resp = await fetch(`http://app/chat/history?room=${encodeURIComponent(roomId)}`, { headers: { Accept: 'application/json' } });
        const data: any = await resp.json();
        const history = Array.isArray(data?.messages) ? data.messages : [];
        socket.emit('chat_history', { roomId, messages: history });
      } catch (err) {
        socket.emit('chat_error', { message: 'Failed to load history' });
      }
    });

    socket.on('leave_room', ({ roomId }: { roomId: string }) => {
      if (!roomId) return;
      socket.leave(roomId);
    });    socket.on('send_message', async ({ roomId, message }: { roomId: string; message: string }) => {
      if (!roomId || !message) return;
      try {
        const resp = await fetch('http://app/chat/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ 
            roomId, 
            message,
            // Pass user info from socket session to PHP
            user_id: user.user_id,
            user_name: user.name || user.email || 'User'
          }),
        });
        const data: any = await resp.json();
        const saved = data?.message;
        if (!saved) throw new Error(data?.message || 'No message');
        nsp.to(roomId).emit('new_message', { roomId, message: saved });
      } catch (err: any) {
        socket.emit('chat_error', { message: err.message || 'Failed to send' });
      }
    });

    socket.on('disconnect', () => {
      // no-op
    });
  });
}
