# VastraKart — Indian Clothing E-Commerce Platform

Production-grade Indian fashion e-commerce platform built block-by-block with strict TypeScript, Next.js 14 App Router, Tailwind CSS design tokens, Express API, and shared domain contracts.

## Monorepo Architecture

```text
vastrakart-platform/
├── apps/
│   ├── web/        # Next.js 14 App Router + Tailwind + Zustand + TanStack Query
│   └── api/        # Express + TypeScript REST API (MongoDB/Redis with local fallback)
└── packages/
    └── shared/     # Shared TypeScript types, Zod schemas, design tokens, copy, mock catalog
```

## Quick Start

1. Copy environment template:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies and build shared contracts:
   ```bash
   npm install
   npm run build
   ```
3. Run development servers (API on `:4000`, Web on `:3000`):
   ```bash
   npm run dev
   ```
4. Verify checks:
   ```bash
   npm run typecheck && npm run lint && npm test
   ```
