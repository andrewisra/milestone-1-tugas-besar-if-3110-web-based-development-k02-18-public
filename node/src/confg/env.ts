export const env = {
  port: parseInt(process.env.NODE_PORT || "3000", 10),

  db: {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "wbd",
  },

  jwt: {
    secret: process.env.ADMIN_JWT_SECRET || "dev-secret",
    expiresIn: "1h",
  },
};
