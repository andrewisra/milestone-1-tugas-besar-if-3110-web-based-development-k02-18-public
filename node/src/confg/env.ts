import dotenv from 'dotenv';

dotenv.config();

export type EnvConfig = {
  PHP_SESSION_COOKIE_NAME: string;
  PHP_SESSION_VALIDATION_URL?: string;
};

export const env: EnvConfig = {
  PHP_SESSION_COOKIE_NAME: process.env.PHP_SESSION_COOKIE_NAME ?? 'PHPSESSID',
  PHP_SESSION_VALIDATION_URL: process.env.PHP_SESSION_VALIDATION_URL,
};

if (!env.PHP_SESSION_VALIDATION_URL) {
  console.warn(
    '[env] PHP_SESSION_VALIDATION_URL belum diset; wsAuthSession akan menolak koneksi sampai nilai ini diberikan.'
  );
}
