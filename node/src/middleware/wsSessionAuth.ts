import type { Socket } from 'socket.io';
import { env } from '../confg/env';

export interface WsUser {
  user_id: number;
  email: string;
  name: string;
  role: 'BUYER' | 'SELLER' | 'ADMIN';
  balance: number;
}

export interface WsFeatureFlags {
  chat_enabled: boolean;
  auction_enabled: boolean;
  checkout_enabled: boolean;
}

declare module 'socket.io' {
  interface SocketData {
    user?: WsUser;
    featureFlags?: WsFeatureFlags;
  }
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;

  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [rawKey, ...rest] = part.split('=');
    if (!rawKey) continue;
    const key = rawKey.trim();
    const value = rest.join('=').trim();
    if (!key) continue;
    result[key] = decodeURIComponent(value);
  }
  return result;
}

export async function wsAuthSession(socket: Socket, next: (err?: Error) => void) {
  try {
    const cookieHeader = socket.handshake.headers.cookie ?? '';
    const cookies = parseCookies(cookieHeader);

    const sessionCookieName = env.PHP_SESSION_COOKIE_NAME;

    const sessionId = cookies[sessionCookieName];

    if (!sessionId) {
      return next(new Error('UNAUTHENTICATED: missing session cookie'));
    }

    const validationUrl = env.PHP_SESSION_VALIDATION_URL;

    if (!validationUrl) {
      console.error(
        '[wsAuthSession] PHP_SESSION_VALIDATION_URL belum diset di env.ts atau environment variables'
      );
      return next(new Error('SERVER_MISCONFIGURED'));
    }

    // Kirim request ke PHP dengan cookie session
    const resp = await fetch(validationUrl, {
      method: 'GET',
      headers: {
        Cookie: `${sessionCookieName}=${encodeURIComponent(sessionId)}`,
        Accept: 'application/json',
      },
    });

    if (!resp.ok) {
      console.warn(
        '[wsAuthSession] Session validation failed:',
        resp.status,
        resp.statusText
      );
      return next(new Error('UNAUTHENTICATED'));
    }

    const data: any = await resp.json();

    if (!data.user) {
      return next(new Error('UNAUTHENTICATED: no user in response'));
    }

    const user: WsUser = {
      user_id: data.user.user_id,
      email: data.user.email,
      name: data.user.name,
      role: String(data.user.role || '').toUpperCase() as WsUser['role'],
      balance: data.user.balance,
    };

    const featureFlags: WsFeatureFlags = {
      chat_enabled: data.feature_flags?.chat_enabled ?? true,
      auction_enabled: data.feature_flags?.auction_enabled ?? true,
      checkout_enabled: data.feature_flags?.checkout_enabled ?? true,
    };

    socket.data.user = user;
    socket.data.featureFlags = featureFlags;

    return next();
  } catch (err) {
    console.error('[wsAuthSession] error:', err);
    return next(new Error('INTERNAL_SERVER_ERROR'));
  }
}
