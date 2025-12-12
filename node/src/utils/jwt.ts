import jwt from "jsonwebtoken";

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || "dev-secret-admin";
const USER_JWT_SECRET = process.env.USER_JWT_SECRET || "dev-secret-user"; 

const EXPIRES_IN = "1h";

export interface AdminJwtPayload {
  user_id: number;
  email: string;
  role: "ADMIN";
}

export interface UserJwtPayload {
  user_id: number;
  email: string;
  role: "BUYER" | "SELLER";
}

export function signAdminToken(payload: AdminJwtPayload) {
  return jwt.sign(payload, ADMIN_JWT_SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyAdminToken(token: string): AdminJwtPayload {
  return jwt.verify(token, ADMIN_JWT_SECRET) as AdminJwtPayload;
}
export function verifyUserToken(token: string): UserJwtPayload {
  return jwt.verify(token, USER_JWT_SECRET) as UserJwtPayload;
}