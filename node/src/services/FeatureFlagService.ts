import { pool } from "../confg/db";

export interface FlagCheckResult {
  isEnabled: boolean;
  reason: string | null;
}

export const checkFeatureAccess = async (
  userId: number | null,
  featureName: string
): Promise<FlagCheckResult> => {
  const query = `
    SELECT is_enabled, reason, user_id
    FROM user_feature_access
    WHERE feature_name = ? 
    AND (user_id = ? OR user_id IS NULL)
    ORDER BY user_id DESC 
    LIMIT 1
  `;

  const [rows]: any = await pool.query(query, [featureName, userId]);

  if (rows.length === 0) {
    return { isEnabled: true, reason: null };
  }

  const isEnabled = rows[0].is_enabled === 1 || rows[0].is_enabled === true;
  
  return {
    isEnabled: isEnabled,
    reason: rows[0].reason
  };
};

export const getAllUserFlags = async (userId: number | null) => {
  const features = ['checkout_enabled', 'chat_enabled', 'auction_enabled'];
  const result: Record<string, FlagCheckResult> = {};

  for (const feature of features) {
    result[feature] = await checkFeatureAccess(userId, feature);
  }

  return result;
};
