---
id: T-ARCH-02
title: ESLint with the deterministic-sim rule + generated registries
tier: A
area: arch
priority: 10
lockfile: true
depends: []
write: [tools/**, package.json, pnpm-lock.yaml, eslint.config.js, packages/*/package.json, apps/*/package.json, docs/VERSIONS.md]
verify: pnpm verify
model_hint: Claude Opus
status: open
---
# T-ARCH-02 · Lint + registries

## Goal
Mechanical feedback for every agent: ESLint (flat config, typescript-eslint) in every package's `verify`, custom rule `lunatici/deterministic-sim` (AGENTS.md §6.4: no Math.random/Date.now/performance.now/Math trig/pow/exp/log/sqrt, no for-in, in `**/sim.ts` and `packages/shared/src/rules/**`), plus `tools/gen-registry.ts` for minigames/boards/characters (AGENTS.md §6.2) once those packages exist.

## Read first
1. `AGENTS.md` §6, §7. 2. `tools/task.mjs` (do not break it). 3. `docs/VERSIONS.md`.

## Steps
1. Add deps (pin exact), config, rule with tests. 2. Wire `lint` into each package's `verify`. 3. Record versions. 4. `pnpm verify`, `node tools/task.mjs finish`.

## Done when
- [ ] a sim using Math.random fails lint with a clear message; verify green everywhere
