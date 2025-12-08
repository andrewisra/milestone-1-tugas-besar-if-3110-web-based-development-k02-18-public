// src/middleware/adminJwt.ts
import { Request, Response, NextFunction } from "express";
import { verifyAdminToken } from "../utils/jwt";

export function adminJwtMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verifyAdminToken(token);

    if (payload.role !== "ADMIN") {
      return res.status(403).json({ message: "Forbidden" });
    }

    (req as any).admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}