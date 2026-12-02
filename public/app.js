const MAX_POINTS = 60;
const state = {
  paused: false,
  pollMs: 1500,
  timerId: null,
  tickCount: 0,
  cpuHistory: [],
  ramHistory: [],
  lastRepo: null,
  lastProcesses: [],
};

const els = {
  livePill: document.getElementById('live-pill'),
  liveLabel: document.getElementById('live-label'),
  hostMeta: document.getElementById('host-meta'),
  intervalSelect: document.getElementById('interval-select'),
  toggleLive: document.getElementById('toggle-live'),
  refreshRepo: document.getElementById('refresh-repo'),
  toggleTheme: document.getElementById('toggle-theme'),
  cpuCores: document.getElementById('cpu-cores'),
  cpuPercent: document.getElementById('cpu-percent'),
  cpuBar: document.getElementById('cpu-bar'),
  cpuLoad: document.getElementById('cpu-load'),
  ramPercent: document.getElementById('ram-percent'),
  ramUsed: document.getElementById('ram-used'),
  ramBar: document.getElementById('ram-bar'),
  ramDetail: document.getElementById('ram-detail'),
  diskPercent: document.getElementById('disk-percent'),
  diskFree: document.getElementById('disk-free'),
  diskBar: document.getElementById('disk-bar'),
  diskDetail: document.getElementById('disk-detail'),
  gitSyncBadge: document.getElementById('git-sync-badge'),
  gitBranch: document.getElementById('git-branch'),
  gitSlug: document.getElementById('git-slug'),
  gitTree: document.getElementById('git-tree'),
  chart: document.getElementById('telemetry-chart'),
  cpuModel: document.getElementById('cpu-model'),
  lastUpdated: document.getElementById('last-updated'),
  repoStats: document.getElementById('repo-stats'),
  changesBox: document.getElementById('changes-box'),
  commitList: document.getElementById('commit-list'),
  commitFilter: document.getElementById('commit-filter'),
  processBody: document.getElementById('process-body'),
  processFilter: document.getElementById('process-filter'),
};

function formatBytesGiB(bytes) {
  return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
}

function formatBytesGB(bytes) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderChart() {
  const svg = els.chart;
  const width = 720;
  const height = 240;
  const padX = 36;
  const padY = 18;
  const plotW = width - padX - 12;
  const plotH = height - padY * 2;

  svg.replaceChildren();
  const ns = 'http://www.w3.org/2000/svg';

  for (const pct of [0, 25, 50, 75, 100]) {
    const y = padY + plotH - (pct / 100) * plotH;
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', String(padX));
    line.setAttribute('x2', String(width - 12));
    line.setAttribute('y1', String(y));
    line.setAttribute('y2', String(y));
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-opacity', '0.12');
    line.setAttribute('stroke-dasharray', pct === 0 ? '0' : '4 4');
    svg.appendChild(line);

    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', '4');
    label.setAttribute('y', String(y + 4));
    label.setAttribute('font-size', '11');
    label.setAttribute('fill', 'var(--muted)');
    label.textContent = `${pct}%`;
    svg.appendChild(label);
  }

  function buildPath(values, color, fillOpacity) {
    if (values.length === 0) return;
    const step = values.length > 1 ? plotW / (MAX_POINTS - 1) : plotW;
    const offset = (MAX_POINTS - values.length) * step;
    const points = values.map((val, idx) => {
      const clamped = Math.max(0, Math.min(100, val));
      const x = padX + offset + idx * step;
      const y = padY + plotH - (clamped / 100) * plotH;
      return [x, y];
    });

    const lineD = points
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(' ');

    if (points.length > 1) {
      const areaD = `${lineD} L ${points[points.length - 1][0].toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0][0].toFixed(1)} ${(padY + plotH).toFixed(1)} Z`;
      const area = document.createElementNS(ns, 'path');
      area.setAttribute('d', areaD);
      area.setAttribute('fill', color);
      area.setAttribute('fill-opacity', String(fillOpacity));
      svg.appendChild(area);
    }

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', lineD);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-linecap', 'round');
    svg.appendChild(path);

    const [lastX, lastY] = points[points.length - 1];
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', String(lastX));
    dot.setAttribute('cy', String(lastY));
    dot.setAttribute('r', '4');
    dot.setAttribute('fill', color);
    svg.appendChild(dot);
  }

  buildPath(state.ramHistory, 'var(--ram)', 0.1);
  buildPath(state.cpuHistory, 'var(--cpu)', 0.16);
}

function renderProcesses() {
  const filter = els.processFilter.value.trim().toLowerCase();
  const rows = state.lastProcesses.filter((proc) =>
    proc.command.toLowerCase().includes(filter),
  );
  els.processBody.replaceChildren();

  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = makeEl('td', 'empty-state', 'No matching processes.');
    td.colSpan = 4;
    tr.appendChild(td);
    els.processBody.appendChild(tr);
    return;
  }

  for (const proc of rows) {
    const tr = document.createElement('tr');
    tr.appendChild(makeEl('td', 'mono', String(proc.pid)));
    tr.appendChild(makeEl('td', 'mono', proc.command));
    tr.appendChild(makeEl('td', 'mono', `${proc.cpuPercent.toFixed(1)}%`));
    tr.appendChild(makeEl('td', 'mono', `${proc.memPercent.toFixed(1)}%`));
    els.processBody.appendChild(tr);
  }
}

function renderMetrics(metrics) {
  const { host, cpu, memory, disk, processes } = metrics;
  const codespaceTag = host.isCodespace ? 'GitHub Codespace' : 'Local Host';
  els.hostMeta.textContent = `${codespaceTag} • ${host.hostname} • ${host.osName} • Node ${host.nodeVersion} • Up ${formatUptime(host.uptimeSeconds)}`;

  els.cpuCores.textContent = `${cpu.cores} cores`;
  els.cpuPercent.textContent = `${cpu.usedPercent.toFixed(1)}%`;
  els.cpuBar.style.width = `${Math.min(100, cpu.usedPercent)}%`;
  els.cpuLoad.textContent = `Load avg: ${cpu.loadAvg.join(' / ')}`;
  els.cpuModel.textContent = `CPU: ${cpu.model}`;

  els.ramPercent.textContent = `${memory.usedPercent.toFixed(1)}%`;
  els.ramUsed.textContent = `${formatBytesGiB(memory.usedBytes)} / ${formatBytesGiB(memory.totalBytes)}`;
  els.ramBar.style.width = `${Math.min(100, memory.usedPercent)}%`;
  const swapLabel =
    memory.swapTotalBytes > 0
      ? `Swap: ${formatBytesGiB(memory.swapUsedBytes)}`
      : 'No swap';
  els.ramDetail.textContent = `Available: ${formatBytesGiB(memory.availableBytes)} • ${swapLabel}`;

  if (disk) {
    els.diskPercent.textContent = `${disk.usedPercent.toFixed(1)}%`;
    els.diskFree.textContent = `${formatBytesGB(disk.availableBytes)} free`;
    els.diskBar.style.width = `${Math.min(100, disk.usedPercent)}%`;
    els.diskDetail.textContent = `Used ${formatBytesGB(disk.usedBytes)} of ${formatBytesGB(disk.totalBytes)}`;
  }

  state.cpuHistory.push(cpu.usedPercent);
  state.ramHistory.push(memory.usedPercent);
  if (state.cpuHistory.length > MAX_POINTS) state.cpuHistory.shift();
  if (state.ramHistory.length > MAX_POINTS) state.ramHistory.shift();
  renderChart();

  state.lastProcesses = processes || [];
  renderProcesses();

  els.lastUpdated.textContent = `Last update: ${new Date(metrics.timestamp).toLocaleTimeString()}`;
}

function renderCommits() {
  const repo = state.lastRepo;
  if (!repo || !repo.available) return;

  const filter = els.commitFilter.value.trim().toLowerCase();
  const commits = (repo.commits || []).filter(
    (c) =>
      c.subject.toLowerCase().includes(filter) ||
      c.shortHash.toLowerCase().includes(filter) ||
      c.author.toLowerCase().includes(filter),
  );

  els.commitList.replaceChildren();
  if (commits.length === 0) {
    els.commitList.appendChild(makeEl('div', 'empty-state', 'No matching commits found.'));
    return;
  }

  for (const commit of commits) {
    const row = makeEl('div', 'commit-row');
    const top = makeEl('div', 'commit-top');
    top.appendChild(makeEl('span', 'commit-subject', commit.subject));
    top.appendChild(makeEl('span', 'commit-hash', commit.shortHash));
    row.appendChild(top);
    row.appendChild(
      makeEl('div', 'commit-meta', `${commit.author} • ${commit.relativeDate}`),
    );
    els.commitList.appendChild(row);
  }
}

function renderRepo(repo) {
  state.lastRepo = repo;
  if (!repo.available) {
    els.gitBranch.textContent = 'Unavailable';
    els.gitSyncBadge.textContent = 'Error';
    els.gitSyncBadge.className = 'badge badge-warn';
    els.repoStats.textContent = repo.error || 'Not a git repository';
    return;
  }

  const { status } = repo;
  els.gitBranch.textContent = status.branch;
  els.gitSlug.textContent = `Repo: ${repo.repoSlug || repo.remoteUrl || 'local only'}`;
  els.gitTree.textContent = status.clean
    ? 'Working tree: clean'
    : `Working tree: ${status.changes.length} changed file(s)`;

  if (!repo.remoteReachable) {
    els.gitSyncBadge.textContent = 'Local';
    els.gitSyncBadge.className = 'badge badge-warn';
  } else if (repo.syncedWithRemote && status.ahead === 0 && status.behind === 0) {
    els.gitSyncBadge.textContent = 'Synced';
    els.gitSyncBadge.className = 'badge badge-ok';
  } else {
    els.gitSyncBadge.textContent = `↑${status.ahead} ↓${status.behind}`;
    els.gitSyncBadge.className = 'badge badge-warn';
  }

  els.repoStats.textContent = `${repo.trackedFileCount} tracked files (${formatBytesGB(repo.trackedTotalBytes)}) • Branches: ${repo.branches.join(', ')}`;

  els.changesBox.replaceChildren();
  if (status.clean) {
    els.changesBox.appendChild(makeEl('span', 'clean-chip', 'Working tree clean'));
  } else {
    for (const item of status.changes.slice(0, 8)) {
      els.changesBox.appendChild(
        makeEl('span', 'change-chip', `${item.code} ${item.path}`),
      );
    }
  }

  renderCommits();
}

function setStatusPill(mode, label) {
  els.livePill.className = `status-pill ${mode}`.trim();
  els.liveLabel.textContent = label;
}

async function pollMetrics(includeRepo = false) {
  try {
    const endpoint = includeRepo ? '/api/overview' : '/api/metrics';
    const res = await fetch(endpoint, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (includeRepo) {
      renderMetrics(data.metrics);
      renderRepo(data.repo);
    } else {
      renderMetrics(data);
    }

    if (!state.paused) {
      setStatusPill('', `LIVE • ${(state.pollMs / 1000).toFixed(1).replace(/\.0$/, '')}s`);
    }
  } catch (err) {
    setStatusPill('error', 'OFFLINE');
    els.lastUpdated.textContent = `Connection error: ${err.message}`;
  }
}

async function refreshRepoNow() {
  els.refreshRepo.disabled = true;
  els.refreshRepo.textContent = 'Refreshing…';
  try {
    const res = await fetch('/api/repo?refresh=1', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const repo = await res.json();
    renderRepo(repo);
  } finally {
    els.refreshRepo.disabled = false;
    els.refreshRepo.textContent = 'Refresh Git';
  }
}

function startPolling() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    if (state.paused) return;
    state.tickCount += 1;
    pollMetrics(state.tickCount % 6 === 0);
  }, state.pollMs);
}

els.toggleLive.addEventListener('click', () => {
  state.paused = !state.paused;
  els.toggleLive.textContent = state.paused ? 'Resume' : 'Pause';
  if (state.paused) {
    setStatusPill('paused', 'PAUSED');
  } else {
    pollMetrics(true);
  }
});

els.intervalSelect.addEventListener('change', () => {
  state.pollMs = Number.parseInt(els.intervalSelect.value, 10);
  startPolling();
  if (!state.paused) {
    setStatusPill('', `LIVE • ${(state.pollMs / 1000).toFixed(1).replace(/\.0$/, '')}s`);
  }
});

els.refreshRepo.addEventListener('click', () => {
  refreshRepoNow().catch(() => {});
});

els.toggleTheme.addEventListener('click', () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  els.toggleTheme.textContent = next === 'dark' ? 'Light' : 'Dark';
});

els.commitFilter.addEventListener('input', renderCommits);
els.processFilter.addEventListener('input', renderProcesses);

pollMetrics(true);
startPolling();
