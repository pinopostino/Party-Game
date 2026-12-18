---
id: T-ART-07
title: Hats system + first 6 hats
tier: B
area: art
priority: 30
depends: []
write: [packages/art/src/hats/**, packages/art/src/rig/bean.ts, packages/art/src/index.ts]
verify: pnpm --filter @lunatici/art verify
model_hint: Claude Sonnet
status: open
---
# T-ART-07 · Hats

## Goal
Players customise their animal with a hat (AGENTS.md §3.3). `CharacterSkin.hatId` exists in the contract but is ignored by the rig.

## Read first
1. `AGENTS.md` §3.3, §3.4
2. `packages/shared/src/contracts/character.ts`, `packages/art/src/rig/bean.ts`, `packages/art/src/rig/types.ts`

## Spec
- `packages/art/src/hats/<hatId>/index.ts` exports a `HatDef { id, nameKey, build(ctx): THREE.Object3D }` (define the type in `packages/art/src/hats/types.ts`); each hat folder has `i18n.it.json`.
- Hats are discovered with a registry file you write in `packages/art/src/hats/index.ts` (a plain array is fine for now).
- `buildCharacter` attaches the hat to `head.top`; species with ears on top (e.g. molla) must still look right: hats sit between the ears.
- First 6 hats (luna-park themed, no sweets): cilindro (top hat), cappellino da giostraio (striped boater), corona di lampadine (bulb crown), cappello da capostazione, berretto da guardiano (stolen keeper cap), antenne a molla con stelline.
- Each hat ≤ 400 triangles. Add a test like `characters.test.ts` that builds every animal with every hat.
- Client: do NOT touch apps/client (another card will add the picker).

## Steps
1. Types + registry + 6 hats + test. 2. Hook into bean.ts. 3. `pnpm --filter @lunatici/art verify`. 4. `node tools/task.mjs finish`.

## Done when
- [ ] every animal × every hat builds within budget, verify green
