import http from "http";
import app from "./app";
import { env } from "./confg/env";
// import { initSockets } from "./socket";

const server = http.createServer(app);

// initSockets(server);

server.listen(env.port, () => {
  console.log(`Node running on port ${env.port}`);
});