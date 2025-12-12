import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import adminRoutes from "./routes/admin.routes";
import flagRoutes from "./routes/flags.routes";
import auctionRoutes from "./routes/auction.routes";
import sessionRoutes from "./routes/session.routes";
// import chatRoutes from "./routes/chat.routes";
// import pushRoutes from "./routes/push.routes";

const app = express();

app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/session", sessionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/flags", flagRoutes);
app.use("/api/auction", auctionRoutes);
// app.use("/api/chat", chatRoutes);
// app.use("/api/push", pushRoutes);

export default app;
