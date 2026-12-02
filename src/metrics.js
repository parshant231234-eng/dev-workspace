import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Parse the aggregate CPU counters from /proc/stat text.
 * @param {string} content
 * @returns {{ idle: number, total: number } | null}
 */
export function parseProcStat(content) {
  const cpuLine = content
    .split('\n')
    .find((line) => line.startsWith('cpu '));
  if (!cpuLine) return null;

  const parts = cpuLine
    .trim()
    .split(/\s+/)
    .slice(1)
    .map((value) => Number.parseInt(value, 10));

  if (parts.length < 4 || parts.some((value) => !Number.isFinite(value))) {
    return null;
  }

  const idle = parts[3] + (parts[4] ?? 0);
  const total = parts.reduce((sum, value) => sum + value, 0);
  return { idle, total };
}

/**
 * Compute CPU usage percentage from two consecutive /proc/stat snapshots.
 * @param {{ idle: number, total: number } | null} prev
 * @param {{ idle: number, total: number } | null} curr
 * @returns {number | null}
 */
export function computeCpuPercent(prev, curr) {
  if (!prev || !curr) return null;
  const totalDelta = curr.total - prev.total;
  const idleDelta = curr.idle - prev.idle;
  if (totalDelta <= 0) return null;
  const busy = Math.max(0, totalDelta - idleDelta);
  return Number(((busy / totalDelta) * 100).toFixed(1));
}

/**
 * Parse memory and swap values (in bytes) from /proc/meminfo text.
 * @param {string} content
 */
export function parseProcMeminfo(content) {
  const valuesKb = {};
  for (const line of content.split('\n')) {
    const match = /^([A-Za-z0-9_()]+):\s+(\d+)\s+kB/.exec(line);
    if (match) {
      valuesKb[match[1]] = Number.parseInt(match[2], 10);
    }
  }

  const totalBytes = (valuesKb.MemTotal ?? 0) * 1024;
  const availableKb =
    valuesKb.MemAvailable ??
    (valuesKb.MemFree ?? 0) + (valuesKb.Buffers ?? 0) + (valuesKb.Cached ?? 0);
  const availableBytes = Math.min(totalBytes, availableKb * 1024);
  const usedBytes = Math.max(0, totalBytes - availableBytes);
  const swapTotalBytes = (valuesKb.SwapTotal ?? 0) * 1024;
  const swapFreeBytes = (valuesKb.SwapFree ?? 0) * 1024;
  const swapUsedBytes = Math.max(0, swapTotalBytes - swapFreeBytes);

  return {
    totalBytes,
    availableBytes,
    usedBytes,
    usedPercent: totalBytes > 0 ? Number(((usedBytes / totalBytes) * 100).toFixed(1)) : 0,
    buffersBytes: (valuesKb.Buffers ?? 0) * 1024,
    cachedBytes: (valuesKb.Cached ?? 0) * 1024,
    swapTotalBytes,
    swapUsedBytes,
  };
}

/**
 * Read disk stats for a given filesystem path using Node's statfsSync.
 * @param {string} targetPath
 */
export function readDiskMetrics(targetPath) {
  try {
    const stats = fs.statfsSync(targetPath);
    const blockSize = stats.bsize;
    const totalBytes = stats.blocks * blockSize;
    const freeBytes = stats.bavail * blockSize;
    const usedBytes = Math.max(0, totalBytes - stats.bfree * blockSize);
    return {
      path: targetPath,
      totalBytes,
      usedBytes,
      availableBytes: freeBytes,
      usedPercent: totalBytes > 0 ? Number(((usedBytes / totalBytes) * 100).toFixed(1)) : 0,
    };
  } catch {
    return null;
  }
}

/**
 * Parse output of `ps -eo pid,comm,%cpu,%mem --sort=-%cpu`.
 * @param {string} stdout
 * @param {number} limit
 */
export function parseProcessList(stdout, limit = 8) {
  const lines = stdout.trim().split('\n').slice(1);
  const processes = [];
  for (const line of lines) {
    const match = /^\s*(\d+)\s+(\S+)\s+([\d.]+)\s+([\d.]+)\s*$/.exec(line);
    if (!match) continue;
    processes.push({
      pid: Number.parseInt(match[1], 10),
      command: match[2],
      cpuPercent: Number.parseFloat(match[3]),
      memPercent: Number.parseFloat(match[4]),
    });
    if (processes.length >= limit) break;
  }
  return processes;
}

/**
 * Read a short OS pretty name from /etc/os-release if present.
 */
function readOsPrettyName() {
  try {
    const content = fs.readFileSync('/etc/os-release', 'utf8');
    const match = /^PRETTY_NAME="([^"]+)"/m.exec(content);
    return match ? match[1] : `${os.type()} ${os.release()}`;
  } catch {
    return `${os.type()} ${os.release()}`;
  }
}

/**
 * Create a stateful collector that tracks CPU deltas across requests.
 * @param {{ workspaceDir?: string }} options
 */
export function createSystemCollector({ workspaceDir = process.cwd() } = {}) {
  let prevCpuSample = null;
  let lastCpuPercent = 0;

  try {
    prevCpuSample = parseProcStat(fs.readFileSync('/proc/stat', 'utf8'));
  } catch {
    prevCpuSample = null;
  }

  return async function collectSystemMetrics() {
    let cpuSample = null;
    try {
      cpuSample = parseProcStat(fs.readFileSync('/proc/stat', 'utf8'));
    } catch {
      cpuSample = null;
    }

    const deltaPercent = computeCpuPercent(prevCpuSample, cpuSample);
    if (cpuSample) prevCpuSample = cpuSample;
    if (deltaPercent !== null) lastCpuPercent = deltaPercent;

    let memory;
    try {
      memory = parseProcMeminfo(fs.readFileSync('/proc/meminfo', 'utf8'));
    } catch {
      const total = os.totalmem();
      const free = os.freemem();
      const used = Math.max(0, total - free);
      memory = {
        totalBytes: total,
        availableBytes: free,
        usedBytes: used,
        usedPercent: total > 0 ? Number(((used / total) * 100).toFixed(1)) : 0,
        buffersBytes: 0,
        cachedBytes: 0,
        swapTotalBytes: 0,
        swapUsedBytes: 0,
      };
    }

    let processes = [];
    try {
      const { stdout } = await execFileAsync(
        'ps',
        ['-eo', 'pid,comm,%cpu,%mem', '--sort=-%cpu'],
        { timeout: 2500 },
      );
      processes = parseProcessList(stdout, 8);
    } catch {
      processes = [];
    }

    const cpus = os.cpus();
    return {
      timestamp: new Date().toISOString(),
      host: {
        hostname: os.hostname(),
        osName: readOsPrettyName(),
        kernel: os.release(),
        arch: os.arch(),
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(os.uptime()),
        isCodespace: process.env.CODESPACES === 'true',
        codespaceName: process.env.CODESPACE_NAME || null,
      },
      cpu: {
        cores: cpus.length,
        model: cpus[0]?.model || 'Unknown CPU',
        usedPercent: lastCpuPercent,
        loadAvg: os.loadavg().map((val) => Number(val.toFixed(2))),
      },
      memory,
      disk: readDiskMetrics(workspaceDir) ?? readDiskMetrics('/'),
      processes,
    };
  };
}
