import type { Server } from 'node:http';
import { createApp } from './app';
import { initializeStorage } from './config/database';
import { config } from './config/env';
import { startBackgroundJobs } from './jobs';

export async function startServer(port = config.port): Promise<Server> {
  const storage = await initializeStorage();
  const app = createApp();
  const jobs = startBackgroundJobs();

  const server = app.listen(port, () => {
    console.info(
      `[vastrakart-api] listening on http://127.0.0.1:${port} (mode: ${storage.mode})`,
    );
  });

  const shutdown = () => {
    jobs.stop();
    server.close(() => {
      process.exit(0);
    });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);

  return server;
}
