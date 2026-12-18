# 0005. Ship the web app as a Next.js static export

- Status: accepted
- Source: `docs/specs/questforge-structure.md` §1 (Desktop), §2 (Stack), §3.1, §9 (Artifacts); roadmap F01, D01, S07

## Context

The same frontend serves the browser and the Tauri desktop app (structure §1, §8). Business rules live in the Go API, and production has no Node runtime (§2).

## Decision

Build `apps/web` with Next.js 16 `output: 'export'`. The result in `out/` is uploaded to S3 + CloudFront and bundled into Tauri.

## Consequences

- No Server Actions, proxy or `cookies()`; auth uses the API's session cookie (web) or bearer token (desktop), switched by `NEXT_PUBLIC_TARGET`.
- No `[id]` route folders; detail pages use query params (`/quests/view?id=...`).
- Bun is a dev and build tool only.
