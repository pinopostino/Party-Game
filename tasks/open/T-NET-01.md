---
id: T-NET-01
title: Server skeleton - Colyseus "hello room" with room codes
tier: A
area: server
priority: 15
lockfile: true
depends: [T-ARCH-03]
write: [apps/server/**, pnpm-lock.yaml, docs/VERSIONS.md]
verify: pnpm --filter @lunatici/server verify
model_hint: Claude Opus
status: open
---
# T-NET-01 · Hello room

## Goal
`apps/server`: Node 22 + Colyseus, private rooms joined by a 5-letter code, lobby phase only, serves the client build in production. Clock-sync ping endpoint (AGENTS.md §6.4).

## Read first
1. `AGENTS.md` §6, §12. 2. `packages/shared/src/contracts/protocol.ts` (from T-ARCH-03).

## Steps
1. Scaffold, pin versions, lobby state, codes, reconnection seat hold (90 s). 2. Tests with the Colyseus test client. 3. `node tools/task.mjs finish`.

## Done when
- [ ] 4 test clients join by code, leave, rejoin; verify green
