import { pool } from "../confg/db";
import bcrypt from "bcrypt";
import { signAdminToken } from "../utils/jwt";

export async function loginAdmin(email: string, password: string) {
  const [rows] = await pool.query(
  "SELECT user_id, email, password, role, name FROM users WHERE email = ? LIMIT 1", [email]);

  if (rows.length === 0) {
    throw new Error("Invalid account");
  }

  const user = rows[0];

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

// node/src/services/AdminServices.ts

// ... imports

// FIX: LIST USER
export async function getUsers({ search, limit, offset }: any) {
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

  // ⚠️ PERUBAHAN PENTING DI SINI:
  // Gunakan destructuring [rows] untuk mengambil datanya saja
  const [rows] = await pool.query(query, params); 
  
  // Opsional: Hitung total count untuk pagination yang benar
  const [countResult]: any = await pool.query(
    `SELECT COUNT(*) as total FROM users WHERE role IN ('BUYER','SELLER') ${search ? "AND (name LIKE ? OR email LIKE ?)" : ""}`,
    search ? [`%${search}%`, `%${search}%`] : []
  );
  
  // Return object agar frontend enak membacanya
  return {
      users: rows,
      total: countResult[0].total
  };
}

// FIX: USER FLAGS
export async function getUserFlags(userId: number) {
  // ⚠️ PERUBAHAN PENTING: Ambil [rows]
  const [rows] = await pool.query(
    `
    SELECT feature_name, is_enabled, reason 
    FROM user_feature_access
    WHERE user_id = ?
    `,
    [userId]
  );

  return rows;
}

// FIX: GLOBAL FLAGS
export async function getGlobalFlags() {
  // ⚠️ PERUBAHAN PENTING: Ambil [rows]
  const [rows] = await pool.query(
    `
    SELECT feature_name, is_enabled, reason
    FROM user_feature_access
    WHERE user_id IS NULL
    `
  );

  return rows;
}

// ... sisa fungsi update (update tidak return data row, jadi aman)


// USER FLAGS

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


// src/services/AdminServices.ts

export async function updateGlobalFlags(flags: any) {
  const features = ["checkout_enabled", "chat_enabled", "auction_enabled"];

  for (const feature of features) {
    const entry = flags[feature];
    const is_enabled = entry.is_enabled;
    const reason = entry.reason || null;

    if (!is_enabled) {
      if (!reason || reason.length < 20) {
        throw new Error("Global disable reason must be at least 20 characters"); // Sesuai spec [cite: 1076]
      }
    }

    // 1. Cek apakah row global untuk fitur ini sudah ada
    const [rows]: any = await pool.query(
      `SELECT access_id FROM user_feature_access WHERE user_id IS NULL AND feature_name = ?`,
      [feature]
    );

    if (rows.length > 0) {
      // 2. Jika ada, UPDATE
      await pool.query(
        `UPDATE user_feature_access 
         SET is_enabled = ?, reason = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE access_id = ?`,
        [is_enabled, reason, rows[0].access_id]
      );
    } else {
      // 3. Jika tidak ada, INSERT
      await pool.query(
        `INSERT INTO user_feature_access (user_id, feature_name, is_enabled, reason)
         VALUES (NULL, ?, ?, ?)`,
        [feature, is_enabled, reason]
      );
    }
  }

  return { message: "Global flags updated" };
}