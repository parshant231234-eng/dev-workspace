import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractRepoSlug,
  parseGitLog,
  parseGitStatus,
} from '../src/git-info.js';
import {
  computeCpuPercent,
  parseProcessList,
  parseProcMeminfo,
  parseProcStat,
} from '../src/metrics.js';
import { createMonitorServer, resolveStaticPath } from '../src/server.js';

test('parseProcStat and computeCpuPercent calculate CPU load accurately', () => {
  const s1 = parseProcStat('cpu  100 10 20 800 50 0 20 0 0 0\ncpu0 50 5 10 400 25 0 10 0 0 0\n');
  const s2 = parseProcStat('cpu  150 10 40 820 60 0 20 0 0 0\n');

  assert.deepEqual(s1, { idle: 850, total: 1000 });
  assert.deepEqual(s2, { idle: 880, total: 1100 });
  assert.equal(computeCpuPercent(s1, s2), 70.0);
  assert.equal(computeCpuPercent(null, s2), null);
});

test('parseProcMeminfo parses MemTotal, MemAvailable, and Swap', () => {
  const sample = [
    'MemTotal:        8192000 kB',
    'MemFree:         1024000 kB',
    'MemAvailable:    4096000 kB',
    'Buffers:          256000 kB',
    'Cached:          2048000 kB',
    'SwapTotal:             0 kB',
    'SwapFree:              0 kB',
  ].join('\n');

  const parsed = parseProcMeminfo(sample);
  assert.equal(parsed.totalBytes, 8192000 * 1024);
  assert.equal(parsed.availableBytes, 4096000 * 1024);
  assert.equal(parsed.usedBytes, 4096000 * 1024);
  assert.equal(parsed.usedPercent, 50.0);
  assert.equal(parsed.swapTotalBytes, 0);
});

test('parseProcessList extracts top processes', () => {
  const stdout = [
    '  PID COMMAND         %CPU %MEM',
    '  123 node             4.5  1.2',
    '  456 sshd             0.1  0.3',
  ].join('\n');

  const list = parseProcessList(stdout, 5);
  assert.equal(list.length, 2);
  assert.deepEqual(list[0], {
    pid: 123,
    command: 'node',
    cpuPercent: 4.5,
    memPercent: 1.2,
  });
});

test('parseGitStatus, parseGitLog, and extractRepoSlug handle git metadata', () => {
  const status = parseGitStatus('## main...origin/main [ahead 2, behind 1]\n M src/server.js\n?? notes.txt\n');
  assert.equal(status.branch, 'main');
  assert.equal(status.upstream, 'origin/main');
  assert.equal(status.ahead, 2);
  assert.equal(status.behind, 1);
  assert.equal(status.clean, false);
  assert.equal(status.changes.length, 2);

  const commits = parseGitLog(
    'abc1234567890\x1fabc1234\x1fAdd live monitor\x1fparshant231234-eng\x1f2 minutes ago\x1f2026-12-02T17:20:00Z\x1e',
  );
  assert.equal(commits.length, 1);
  assert.equal(commits[0].shortHash, 'abc1234');
  assert.equal(commits[0].subject, 'Add live monitor');

  assert.equal(
    extractRepoSlug('https://github.com/parshant231234-eng/dev-workspace.git'),
    'parshant231234-eng/dev-workspace',
  );
  assert.equal(
    extractRepoSlug('git@github.com:parshant231234-eng/dev-workspace.git'),
    'parshant231234-eng/dev-workspace',
  );
});

test('resolveStaticPath blocks directory traversal', () => {
  assert.equal(resolveStaticPath('/srv/public', '/../../etc/passwd'), null);
  assert.ok(resolveStaticPath('/srv/public', '/index.html')?.endsWith('/srv/public/index.html'));
});

test('HTTP server serves dashboard assets and live JSON APIs', async () => {
  const server = createMonitorServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');

    const metricsRes = await fetch(`${baseUrl}/api/metrics`);
    assert.equal(metricsRes.status, 200);
    const metrics = await metricsRes.json();
    assert.ok(metrics.cpu.cores >= 1);
    assert.ok(metrics.memory.totalBytes > 0);

    const repoRes = await fetch(`${baseUrl}/api/repo`);
    assert.equal(repoRes.status, 200);
    const repo = await repoRes.json();
    assert.equal(repo.available, true);
    assert.ok(Array.isArray(repo.commits));

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /Codespace Live Monitor/);

    const postRes = await fetch(`${baseUrl}/api/health`, { method: 'POST' });
    assert.equal(postRes.status, 405);

    const missingRes = await fetch(`${baseUrl}/does-not-exist.txt`);
    assert.equal(missingRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
