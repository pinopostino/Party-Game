---
id: T-BOARD-01
title: Pure board rules engine (turns, dice, spaces, Lune)
tier: B
area: board
priority: 20
depends: [T-ARCH-03]
write: [packages/shared/src/rules/**]
verify: pnpm --filter @lunatici/shared verify
model_hint: Claude Sonnet
status: open
---
# T-BOARD-01 · Rules engine

## Goal
Pure, deterministic functions for the Party mode rules of AGENTS.md §4 (no networking, no rendering), so server and bots share them.

## Read first
1. `AGENTS.md` §4, §6.3. 2. `packages/shared/src/contracts/board.ts`, `rng.ts`, `fixed.ts`.

## Steps
1. `rules/state.ts`, `rules/turn.ts` (roll, move, branch, space effects, buying Lune, Ultimo Giro), `rules/minigame-format.ts` (colour → ffa/1v3/2v2), `rules/bonus.ts`.
2. Tests for every rule in §4, incl. a seeded full 10-turn bot game that always terminates.
3. `node tools/task.mjs finish`

## Done when
- [ ] every rule in §4 covered by a test; verify green
