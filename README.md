# Project Runway Control — AutoDev AI

An eight-agent software engineering control center built with TypeScript, React, TanStack Start, Tailwind CSS, and shadcn/ui, with persistent workspaces in Lovable Cloud.

**Repository:** https://github.com/nithish2006-oss/project-runway-control

**Published app:** https://project-runway-control.lovable.app

## MVP capabilities and limitations

- Saves projects, runs, stage state, artifacts, activity logs, and settings.
- Includes a one-click Student Management System demo and eight specialist agent profiles.
- Simulates requirements, architecture, parallel development/database work, testing, bounded repair/retest, release verification, and final reports.
- Supports pause/resume, eligible stage retries, approval gates, artifact downloads, and filtered activity exports.
- Limits repairs to at most three attempts and blocks simulated release completion until simulated tests pass.

**Agent execution, generated artifacts, test results, and release verification are deterministic simulations.** No AI model is called, project code is not executed, and no infrastructure is provisioned or application deployed. Runs advance only while the dashboard is open and visible. Provider connections are not configured.

## Installation

Use Node.js 22 LTS and Bun. The repository includes a Bun lockfile.

```sh
git clone https://github.com/nithish2006-oss/project-runway-control.git
cd project-runway-control
bun install
```

## Environment configuration

For an independent local clone, copy `.env.example` to `.env` and replace the placeholders with your own backend configuration. Do not overwrite the connected Lovable environment with example values.

```sh
cp .env.example .env
```

`VITE_SUPABASE_*` values are browser-visible configuration: only a publishable key is permitted there. `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` configure server access to the same backend.

Privileged workspace operations require a server-managed `SUPABASE_SERVICE_ROLE_KEY`, used only by the generated server-only client. Lovable Cloud supplies server credentials; they are not available for download from Cloud. For an independently hosted backend, supply its credential through the hosting provider's secret manager, never through a `VITE_*` variable or source code. The template intentionally contains no private credential.

A local clone needs access to a configured backend; placeholder values alone do not enable persistence. The schema and seeded definitions are recorded in `drizzle/schema.ts` and `drizzle/migrations/`. Do not reapply migrations to the existing Cloud database or delete existing data.

**Lovable environment constraint:** this connected project requires its generated `.env` to remain tracked for published builds, and manages `.gitignore`. The environment file currently contains public project configuration, not private credentials. The requested untracking and ignore changes cannot be applied from this editor without breaking that platform requirement. In an independent deployment, ignore `.env` and `.env.*` with an exception for `.env.example` before adding any private local configuration. Ignoring a file does not remove earlier Git history; do not rewrite this connected repository's published history.

## Development

```sh
bun run dev
```

Open the local address printed by Vite. The Lovable preview manages its own development server.

## Testing, lint, and production build

```sh
bun run test --maxWorkers=2
bun run lint
bun run build
```

`bun run test:watch` runs tests interactively. Tests cover deterministic progression, repair limits, test/release gates, approvals, timeout/retry behavior, and final reports. The production build bundles the dashboard's browser application and Cloudflare-targeted server; it does not deploy generated projects or publish the dashboard.

## Workspace security

Workspaces are isolated with an opaque HttpOnly browser capability, hashed server-side. Privileged reads and writes stay server-side and are scoped to the workspace. Application tables are not directly accessible to public browser clients. Run starts and state/log/artifact updates use atomic database functions with optimistic revisions.

This MVP does not require account sign-in. Clearing the workspace cookie or switching browsers creates a separate workspace; it does not delete the previous workspace's saved data. Keep capability values and server credentials private.
