import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import './confg/env';
import { registerSockets } from './socket';

const PORT = Number(process.env.NODE_PORT ?? process.env.PORT ?? 3000);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    credentials: true,
  },
});

registerSockets(io);

server.listen(PORT, () => {
  console.log(`Node running on port ${PORT}`);
});
