import { Request, Response, NextFunction } from "express";
import { verifyUserToken } from "../utils/jwt";

export interface AuthenticatedRequest extends Request {
  user?: {
    user_id: number;
    role?: string;
  };
}

export function userAuthMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const xUserId = req.headers['x-user-id'];

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const payload = verifyUserToken(token);
      req.user = { user_id: payload.user_id, role: payload.role };
      return next();
    } catch (err) {
      console.warn("Invalid JWT User Token");
    }
  }

  if (xUserId) {
    const uid = Number(xUserId);
    if (!isNaN(uid)) {
      req.user = { user_id: uid };
      return next();
    }
  }

  return res.status(401).json({ message: "Unauthorized: User ID required" });
}