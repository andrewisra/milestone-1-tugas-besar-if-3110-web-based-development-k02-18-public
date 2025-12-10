import http from "http";
import app from "./app";
import "./confg/env"; 
// import { initSockets } from "./socket";

const PORT = Number(process.env.NODE_PORT ?? process.env.PORT ?? 3000);

const server = http.createServer(app);

const httpServer = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Node running on port ${PORT}`);
});
