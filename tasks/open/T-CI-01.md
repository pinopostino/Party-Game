---
id: T-CI-01
title: GitHub Actions - run pnpm verify on every push and PR
tier: B
area: ci
priority: 25
depends: []
write: [.github/**]
verify: node tools/task.mjs lint-cards
model_hint: Claude Sonnet
status: open
---
# T-CI-01 · CI

## Goal
Every push to `main` and to `card/**` runs `pnpm install --frozen-lockfile` + `pnpm verify` + `node tools/task.mjs lint-cards` + `lint-lines`.

## Read first
1. `AGENTS.md` §7, `docs/VERSIONS.md`, root `package.json`

## Steps
1. `.github/workflows/verify.yml`: ubuntu-latest, Node 22, pnpm version from `packageManager`, cache the pnpm store.
2. `node tools/task.mjs finish` (the workflow runs after your push; check it on GitHub if you can).

## Done when
- [ ] workflow file valid; green run on main
