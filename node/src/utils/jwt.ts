import jwt from "jsonwebtoken";

// 📢 TAMBAHKAN LOGGING SEMENTARA DI SINI
console.log(`[JWT DEBUG] Reading ADMIN_JWT_SECRET: ${process.env.ADMIN_JWT_SECRET}`);
console.log(`[JWT DEBUG] Is using fallback "dev-secret"? ${!process.env.ADMIN_JWT_SECRET}`);

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "dev-secret";
// 📢 Tampilkan nilai yang akhirnya digunakan
console.log(`[JWT DEBUG] Final JWT_SECRET in use: ${JWT_SECRET}`); 

const EXPIRES_IN = "1h";

// ... sisa kode
export interface AdminJwtPayload {
  user_id: number;
  email: string;
  role: "ADMIN";
}

export function signAdminToken(payload: AdminJwtPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyAdminToken(token: string): AdminJwtPayload {
  return jwt.verify(token, JWT_SECRET) as AdminJwtPayload;
}
