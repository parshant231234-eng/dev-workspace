import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/**
 * Parse `git status --porcelain=v1 -b` output into branch and file changes.
 * @param {string} stdout
 */
export function parseGitStatus(stdout) {
  const lines = stdout.split('\n').filter(Boolean);
  let branch = 'unknown';
  let upstream = null;
  let ahead = 0;
  let behind = 0;
  const changes = [];

  for (const line of lines) {
    if (line.startsWith('## ')) {
      const header = line.slice(3);
      const [branchPart, countsPart] = header.split(' [');
      const [localBranch, trackingBranch] = branchPart.split('...');
      branch = localBranch || 'HEAD';
      upstream = trackingBranch || null;

      if (countsPart) {
        const aheadMatch = /ahead (\d+)/.exec(countsPart);
        const behindMatch = /behind (\d+)/.exec(countsPart);
        if (aheadMatch) ahead = Number.parseInt(aheadMatch[1], 10);
        if (behindMatch) behind = Number.parseInt(behindMatch[1], 10);
      }
      continue;
    }

    const code = line.slice(0, 2);
    const filePath = line.slice(3);
    changes.push({ code: code.trim() || code, path: filePath });
  }

  return {
    branch,
    upstream,
    ahead,
    behind,
    clean: changes.length === 0,
    changes,
  };
}

/**
 * Parse custom-delimited `git log` output into structured commit objects.
 * @param {string} stdout
 */
export function parseGitLog(stdout) {
  if (!stdout.trim()) return [];
  const fieldSep = '\x1f';
  const recordSep = '\x1e';

  return stdout
    .split(recordSep)
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [hash, shortHash, subject, author, relativeDate, isoDate] = record.split(fieldSep);
      return { hash, shortHash, subject, author, relativeDate, isoDate };
    });
}

/**
 * Extract owner/repo slug from an HTTPS or SSH GitHub remote URL.
 * @param {string} remoteUrl
 * @returns {string | null}
 */
export function extractRepoSlug(remoteUrl) {
  if (!remoteUrl) return null;
  const trimmed = remoteUrl.trim().replace(/\.git$/, '');
  const httpsMatch = /github\.com\/([^/]+\/[^/]+)$/.exec(trimmed);
  if (httpsMatch) return httpsMatch[1];
  const sshMatch = /github\.com:([^/]+\/[^/]+)$/.exec(trimmed);
  if (sshMatch) return sshMatch[1];
  return null;
}

async function runGit(repoDir, args, timeout = 3000) {
  const { stdout } = await execFileAsync('git', ['-C', repoDir, ...args], {
    timeout,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  return stdout;
}

/**
 * Collect live local Git repository status, commit history, branches, and remote sync state.
 * @param {string} repoDir
 */
export async function collectRepoMetrics(repoDir) {
  try {
    const [statusOut, logOut, branchOut, remoteOut, lsFilesOut] = await Promise.all([
      runGit(repoDir, ['status', '--porcelain=v1', '-b']),
      runGit(repoDir, [
        'log',
        '-n',
        '10',
        '--format=%H%x1f%h%x1f%s%x1f%an%x1f%ar%x1f%aI%x1e',
      ]).catch(() => ''),
      runGit(repoDir, ['branch', '--format=%(refname:short)']).catch(() => ''),
      runGit(repoDir, ['remote', 'get-url', 'origin']).catch(() => ''),
      runGit(repoDir, ['ls-files']).catch(() => ''),
    ]);

    const status = parseGitStatus(statusOut);
    const commits = parseGitLog(logOut);
    const branches = branchOut
      .split('\n')
      .map((name) => name.trim())
      .filter(Boolean);
    const remoteUrl = remoteOut.trim() || null;
    const repoSlug = extractRepoSlug(remoteUrl);

    const trackedFiles = lsFilesOut.split('\n').filter(Boolean);
    let totalBytes = 0;
    for (const relPath of trackedFiles) {
      try {
        totalBytes += fs.statSync(path.join(repoDir, relPath)).size;
      } catch {
        // Ignore files deleted from working tree before commit
      }
    }

    let remoteHead = null;
    let remoteReachable = false;
    if (remoteUrl) {
      try {
        const lsRemote = await runGit(repoDir, ['ls-remote', 'origin', 'HEAD'], 4000);
        const firstToken = lsRemote.trim().split(/\s+/)[0];
        if (firstToken && /^[0-9a-f]{40}$/i.test(firstToken)) {
          remoteHead = firstToken;
          remoteReachable = true;
        }
      } catch {
        remoteReachable = false;
      }
    }

    const localHead = commits[0]?.hash ?? null;
    const syncedWithRemote = Boolean(remoteHead && localHead && remoteHead === localHead);

    return {
      timestamp: new Date().toISOString(),
      available: true,
      repoDir,
      repoSlug,
      remoteUrl,
      remoteReachable,
      remoteHead,
      localHead,
      syncedWithRemote,
      status,
      branches,
      trackedFileCount: trackedFiles.length,
      trackedTotalBytes: totalBytes,
      commits,
    };
  } catch (error) {
    return {
      timestamp: new Date().toISOString(),
      available: false,
      repoDir,
      error: error.message,
    };
  }
}
