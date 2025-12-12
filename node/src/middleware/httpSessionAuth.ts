import type { Request, Response, NextFunction } from 'express';
import { env } from '../confg/env';

export interface HttpUser {
  user_id: number;
  email: string;
  name: string;
  role: 'BUYER' | 'SELLER' | 'ADMIN';
  balance: number;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: HttpUser;
    featureFlags?: {
      chat_enabled: boolean;
      auction_enabled: boolean;
      checkout_enabled: boolean;
    };
  }
}

export async function httpSessionAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const cookies = req.headers.cookie ?? '';
    const sessionCookieName = env.PHP_SESSION_COOKIE_NAME;
    const validationUrl = env.PHP_SESSION_VALIDATION_URL;

    if (!validationUrl) {
      return res.status(500).json({ message: 'SERVER_MISCONFIGURED' });
    }

    const sessionId = getCookieValue(cookies, sessionCookieName);
    if (!sessionId) {
      return res.status(401).json({ message: 'UNAUTHENTICATED' });
    }

    const resp = await fetch(validationUrl, {
      method: 'GET',
      headers: {
        Cookie: `${sessionCookieName}=${encodeURIComponent(sessionId)}`,
        Accept: 'application/json',
      },
    });

    if (!resp.ok) {
      return res.status(401).json({ message: 'UNAUTHENTICATED' });
    }

    const data: any = await resp.json();
    if (!data.user) {
      return res.status(401).json({ message: 'UNAUTHENTICATED' });
    }

    const normalizedRole = String(data.user.role || '').toUpperCase();

    req.user = {
      user_id: data.user.user_id,
      email: data.user.email,
      name: data.user.name,
      role: normalizedRole as HttpUser['role'],
      balance: data.user.balance,
    };

    req.featureFlags = {
      chat_enabled: data.feature_flags?.chat_enabled ?? true,
      auction_enabled: data.feature_flags?.auction_enabled ?? true,
      checkout_enabled: data.feature_flags?.checkout_enabled ?? true,
    };

    next();
  } catch (err) {
    console.error('[httpSessionAuth] error', err);
    res.status(500).json({ message: 'INTERNAL_SERVER_ERROR' });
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
