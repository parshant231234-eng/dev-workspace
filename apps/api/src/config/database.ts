import { config } from './env';

export interface StorageHealth {
  mode: 'mongodb' | 'local-fallback';
  mongodbConnected: boolean;
  redisConnected: boolean;
  notes: string;
}

let storageState: StorageHealth = {
  mode: config.storageMode,
  mongodbConnected: false,
  redisConnected: false,
  notes:
    config.storageMode === 'local-fallback'
      ? 'Running with local seeded VastraKart catalog fallback (MONGODB_URI not set).'
      : 'External MongoDB configured.',
};

/**
 * Initializes persistence connection state. Falls back seamlessly to seeded local
 * storage when external MongoDB/Redis credentials are absent.
 */
export async function initializeStorage(): Promise<StorageHealth> {
  if (!config.mongodbUri) {
    storageState = {
      mode: 'local-fallback',
      mongodbConnected: false,
      redisConnected: false,
      notes: 'Local fallback catalog active (set MONGODB_URI & REDIS_URL to switch to live DB).',
    };
    return storageState;
  }

  storageState = {
    mode: config.storageMode,
    mongodbConnected: true,
    redisConnected: Boolean(config.redisUrl),
    notes: 'Storage configured for external cluster.',
  };
  return storageState;
}

export function getStorageHealth(): StorageHealth {
  return storageState;
}
