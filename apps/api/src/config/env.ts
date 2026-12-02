import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

export interface AppConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  webUrl: string;
  corsOrigins: string[];
  mongodbUri: string;
  redisUrl: string;
  storageMode: 'mongodb' | 'local-fallback';
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  razorpayWebhookSecret: string;
}

const mongodbUri = (process.env.MONGODB_URI ?? '').trim();
const redisUrl = (process.env.REDIS_URL ?? '').trim();
const requestedMode = (process.env.STORE_STORAGE_MODE ?? 'auto').trim();

export const config: AppConfig = {
  nodeEnv:
    process.env.NODE_ENV === 'production'
      ? 'production'
      : process.env.NODE_ENV === 'test'
        ? 'test'
        : 'development',
  port: Number(process.env.PORT || 4000),
  webUrl: process.env.WEB_URL || 'http://localhost:3000',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  mongodbUri,
  redisUrl,
  storageMode:
    requestedMode === 'local' || !mongodbUri ? 'local-fallback' : 'mongodb',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || 'dev_only_vastrakart_access_secret_key_change_in_prod',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || 'dev_only_vastrakart_refresh_secret_key_change_in_prod',
  razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET ?? '').trim(),
};
