import { startServer } from './server';

startServer().catch((error: unknown) => {
  console.error('[vastrakart-api] failed to start:', error);
  process.exit(1);
});
