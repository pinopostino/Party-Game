---
id: T-MG-00
title: Minigame package, golden _template and conformance suite
tier: A
area: minigames
priority: 12
lockfile: true
depends: [T-ARCH-02]
write: [packages/minigames/**, pnpm-lock.yaml]
verify: pnpm --filter @lunatici/minigames verify
model_hint: Claude Opus (or Sonnet)
status: open
---
# T-MG-00 · Template + conformance

## Goal
After this card, every minigame becomes a tier-C "copy the template" card (AGENTS.md §8.3).

## Read first
1. `AGENTS.md` §6.4–6.6, §7.3, §9.2. 2. `packages/shared/src/**`.

## Steps
1. `packages/minigames/src/_template/` (meta, sim, view using SceneApi, bot, i18n, sim.test) — a tiny parallel "press A when the light is green" game with `// TODO(worker)` blocks.
2. `_conformance/` running every check of §7.3 on every folder automatically.
3. Then use T-EVER-CARDS to write one tier-C card per minigame of §10 (parallel ones first).
4. `node tools/task.mjs finish`

## Done when
- [ ] template passes conformance; a deliberately broken copy fails with clear messages
