---
id: T-CLIENT-01
title: Quality presets (basso/medio/alto) with auto-detect
tier: B
area: client
priority: 30
depends: []
write: [apps/client/src/**]
verify: pnpm --filter @lunatici/client verify
model_hint: Claude Sonnet
status: open
---
# T-CLIENT-01 · Quality presets

## Goal
Hold 60 fps on mid-range phones (AGENTS.md §1 pillar 4, §3.4): presets `basso / medio / alto` auto-picked from the first 2 s of frame times.

## Read first
1. `AGENTS.md` §3.4 (rendering), `packages/shared/src/contracts/scene.ts` (`QualityPreset`)
2. `apps/client/src/main.ts`

## Spec
- `apps/client/src/quality.ts`: `measure()` over the first 120 frames → preset; stored in localStorage; user override in a small settings button.
- basso: pixelRatio 1, no outlines (hide meshes with `userData.isOutline`), antialias off; medio: pixelRatio ≤ 1.5; alto: ≤ 2.
- Show current fps + preset in a debug overlay when the URL has `?debug`.

## Steps
1. Implement, wire into main.ts. 2. `pnpm --filter @lunatici/client verify`. 3. `node tools/task.mjs finish`.

## Done when
- [ ] presets switch live, auto-detect works, verify green
