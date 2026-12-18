---
id: T-ARCH-03
title: Contracts board.ts + protocol.ts
tier: A
area: arch
priority: 10
depends: []
write: [packages/shared/src/contracts/**]
verify: pnpm --filter @lunatici/shared verify
model_hint: Claude Opus
status: open
---
# T-ARCH-03 · Board and protocol contracts

## Goal
Freeze the remaining contracts so Board, Netcode and Client work can start in parallel (AGENTS.md §6.6).

## Read first
1. `AGENTS.md` §4 (rules), §6.3 (state machine), §6.4 (netcode), §12 (security). 2. `packages/shared/src/contracts/*`.

## Steps
1. `board.ts`: board JSON schema (spaces with id/type/position3D/next[]/branch, star spot, theme id), space types, `BoardEvents` interface, items.
2. `protocol.ts`: room phases enum, client→server messages, server→client events, typed with discriminated unions; room code alphabet.
3. Type tests (vitest `expectTypeOf`) + a sample board JSON that validates.
4. `node tools/task.mjs finish`

## Done when
- [ ] contracts compile, sample validates, verify green
