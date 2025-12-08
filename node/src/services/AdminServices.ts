// src/services/AdminServices.ts
import { pool } from "../confg/db";
import bcrypt from "bcrypt";
import { signAdminToken } from "../utils/jwt";

export async function loginAdmin(email: string, password: string) {
  const result = await pool.query(
    "SELECT user_id, email, password, role, name FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  if (result.length === 0) {
    throw new Error("Invalid credentials");
  }

  const user = result[0];

  if (user.role !== "ADMIN") {
    throw new Error("Not admin");
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new Error("Invalid credentials");

  const token = signAdminToken({
    user_id: user.user_id,
    email: user.email,
    role: "ADMIN",
  });

  return {
    token,
    admin: {
      id: user.user_id,
      name: user.name,
      email: user.email,
    },
  };
}

// LIST USER (pagination + search)
export async function getUsers({ search, limit, offset }) {
  let query = `
    SELECT user_id, name, email, role, balance, created_at 
    FROM users 
    WHERE role IN ('BUYER','SELLER')
  `;

  const params: any[] = [];

  if (search) {
    query += " AND (name LIKE ? OR email LIKE ?) ";
    params.push(`%${search}%`, `%${search}%`);
  }

  query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  const result = await pool.query(query, params);
  return result;
}

// USER FLAGS
export async function getUserFlags(userId: number) {
  const result = await pool.query(
    `
    SELECT feature_name, is_enabled, reason 
    FROM user_feature_access
    WHERE user_id = ?
    `,
    [userId]
  );

  return result;
}

export async function updateUserFlags(userId: number, flags: any) {
  const features = [
    "checkout_enabled",
    "chat_enabled",
    "auction_enabled",
  ];

  for (const feature of features) {
    const entry = flags[feature];

    const is_enabled = entry.is_enabled;
    const reason = entry.reason || null;

    // minimal 10 char
    if (!is_enabled) {
      if (!reason || reason.length < 10) {
        throw new Error("Reason must be at least 10 characters");
      }
    }

    await pool.query(
      `
      INSERT INTO user_feature_access (user_id, feature_name, is_enabled, reason)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        is_enabled = VALUES(is_enabled),
        reason = VALUES(reason),
        updated_at = CURRENT_TIMESTAMP
      `,
      [userId, feature, is_enabled, reason]
    );
  }

  return { message: "User flags updated" };
}

// GLOBAL FLAGS (user_id = NULL)
export async function getGlobalFlags() {
  const result = await pool.query(
    `
    SELECT feature_name, is_enabled, reason
    FROM user_feature_access
    WHERE user_id IS NULL
    `
  );

  return result;
}

export async function updateGlobalFlags(flags: any) {
  const features = ["checkout_enabled", "chat_enabled", "auction_enabled"];

  for (const feature of features) {
    const entry = flags[feature];
    const is_enabled = entry.is_enabled;
    const reason = entry.reason || null;

    if (!is_enabled) {
      if (!reason || reason.length < 20) {
        throw new Error("Global disable reason must be at least 20 characters");
      }
    }

    await pool.query(
      `
      INSERT INTO user_feature_access (user_id, feature_name, is_enabled, reason)
      VALUES (NULL, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        is_enabled = VALUES(is_enabled),
        reason = VALUES(reason),
        updated_at = CURRENT_TIMESTAMP
      `,
      [feature, is_enabled, reason]
    );
  }

  return { message: "Global flags updated" };
}
