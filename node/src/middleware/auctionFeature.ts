import type { Request, Response, NextFunction } from 'express';
import { env } from '../confg/env';
import { checkFeatureAccess } from '../services/FeatureFlagService';

/**
 * Optionally attaches session user to the request if a valid PHP session cookie exists.
 * Does not block when unauthenticated; used for public auction endpoints that still
 * need to respect feature flags when the user is known.
 */
export async function attachSessionIfPresent(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    if (req.user) return next(); // already attached by httpSessionAuth

    const cookieHeader = req.headers.cookie ?? '';
    const sessionCookieName = env.PHP_SESSION_COOKIE_NAME;
    const validationUrl = env.PHP_SESSION_VALIDATION_URL;

    if (!validationUrl) {
      return next();
    }

    const sessionId = getCookieValue(cookieHeader, sessionCookieName);
    if (!sessionId) {
      return next();
    }

    const resp = await fetch(validationUrl, {
      method: 'GET',
      headers: {
        Cookie: `${sessionCookieName}=${encodeURIComponent(sessionId)}`,
        Accept: 'application/json',
      },
    });

    if (!resp.ok) {
      return next();
    }

    const data: any = await resp.json();
    if (!data.user) {
      return next();
    }

    req.user = {
      user_id: data.user.user_id,
      email: data.user.email,
      name: data.user.name,
      role: data.user.role,
      balance: data.user.balance,
    };

    req.featureFlags = {
      chat_enabled: data.feature_flags?.chat_enabled ?? true,
      auction_enabled: data.feature_flags?.auction_enabled ?? true,
      checkout_enabled: data.feature_flags?.checkout_enabled ?? true,
    };

    return next();
  } catch (err) {
    console.error('[attachSessionIfPresent] error', err);
    return next();
  }
}

/**
 * Enforces auction feature flag globally and per-user. If disabled, returns 403 with reason.
 */
export async function requireAuctionEnabled(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const flag = await checkFeatureAccess(req.user?.user_id ?? null, 'auction_enabled');
    if (!flag.isEnabled) {
      return res.status(403).json({
        message: 'AUCTION_DISABLED',
        reason: flag.reason ?? 'Auction feature disabled',
      });
    }
    return next();
  } catch (err) {
    console.error('[requireAuctionEnabled] error', err);
    return res.status(500).json({ message: 'INTERNAL_SERVER_ERROR' });
  }
}

function getCookieValue(cookieHeader: string, key: string): string | undefined {
  const parts = cookieHeader.split(';').map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith(`${key}=`)) {
      return decodeURIComponent(part.slice(key.length + 1));
    }
  }
  return undefined;
}
