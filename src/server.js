import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectRepoMetrics } from './git-info.js';
import { createSystemCollector } from './metrics.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const DEFAULT_REPO_DIR = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

/**
 * Resolve a request URL path inside publicDir while blocking directory traversal.
 * @param {string} publicDir
 * @param {string} requestPath
 * @returns {string | null}
 */
export function resolveStaticPath(publicDir, requestPath) {
  const cleaned = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '');
  const resolvedBase = path.resolve(publicDir);
  const resolvedTarget = path.resolve(resolvedBase, cleaned);
  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)
  ) {
    return null;
  }
  return resolvedTarget;
}

/**
 * Create the System & GitHub Repo Live Monitor HTTP server.
 * @param {{ repoDir?: string, publicDir?: string, repoCacheTtlMs?: number }} options
 */
export function createMonitorServer({
  repoDir = DEFAULT_REPO_DIR,
  publicDir = DEFAULT_PUBLIC_DIR,
  repoCacheTtlMs = 20_000,
} = {}) {
  const collectSystem = createSystemCollector({ workspaceDir: repoDir });
  let cachedRepo = null;
  let cachedRepoAt = 0;

  async function getRepoSnapshot(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedRepo && now - cachedRepoAt < repoCacheTtlMs) {
      return cachedRepo;
    }
    cachedRepo = await collectRepoMetrics(repoDir);
    cachedRepoAt = now;
    return cachedRepo;
  }

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');

      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
      }

      if (url.pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'ok',
          timestamp: new Date().toISOString(),
          uptimeSeconds: Math.floor(process.uptime()),
        });
        return;
      }

      if (url.pathname === '/api/metrics') {
        const metrics = await collectSystem();
        sendJson(res, 200, metrics);
        return;
      }

      if (url.pathname === '/api/repo') {
        const forceRefresh = url.searchParams.get('refresh') === '1';
        const repo = await getRepoSnapshot(forceRefresh);
        sendJson(res, 200, repo);
        return;
      }

      if (url.pathname === '/api/overview') {
        const forceRefresh = url.searchParams.get('refresh') === '1';
        const [metrics, repo] = await Promise.all([
          collectSystem(),
          getRepoSnapshot(forceRefresh),
        ]);
        sendJson(res, 200, { metrics, repo });
        return;
      }

      const filePath = resolveStaticPath(publicDir, url.pathname);
      if (!filePath) {
        sendJson(res, 403, { error: 'Forbidden' });
        return;
      }

      try {
        const data = await fs.readFile(filePath);
        const ext = path.extname(filePath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        });
        res.end(data);
      } catch (err) {
        if (err.code === 'ENOENT' || err.code === 'EISDIR') {
          sendJson(res, 404, { error: 'Not found' });
          return;
        }
        throw err;
      }
    } catch (error) {
      sendJson(res, 500, { error: error.message || 'Internal server error' });
    }
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '0.0.0.0';
  const server = createMonitorServer();

  server.listen(port, host, () => {
    console.log(`Codespace Monitor listening on http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
