# dev-workspace

Private development workspace configured for GitHub Codespaces, featuring a zero-dependency **System & GitHub Repo Live Monitor Dashboard**.

## Features

- **Real-time System Telemetry:** Live CPU %, load average, memory/swap usage, `/workspaces` disk usage, top processes, and a rolling 60-sample SVG chart.
- **Git & Remote Sync Monitor:** Current branch, working tree status, ahead/behind sync state with `origin`, tracked file summary, and searchable commit history.
- **Zero External Dependencies:** Built with Node.js 22 standard modules (`node:http`, `node:os`, `node:fs`, `node:child_process`, `node:test`).

## Run

```bash
npm start
```

Open port `3000` in your browser (or via Codespaces forwarded port `3000`).

## Test

```bash
npm test
```

## Endpoints

- `GET /` — Interactive live monitor dashboard
- `GET /api/health` — Service health status
- `GET /api/metrics` — Live CPU, memory, disk, host, and top process snapshot
- `GET /api/repo` — Git repository branch, working tree, remote sync, and recent commits (`?refresh=1` forces remote check)
- `GET /api/overview` — Combined metrics + repository snapshot
