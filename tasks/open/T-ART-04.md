---
id: T-ART-04
title: Animal "Ciarla" the toucan
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/ciarla/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-04 · Ciarla, the toucan

## Goal
Add the playable 3D animal **Ciarla** (toucan) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/ciarla/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `ciarla` · **enclosure (zoo tag number):** 14
- **Palette:** body `#26232E`, light `#FFF4DC` (throat bib), accent `#FF8A2A` (beak, feet), extra `#FFD23F` (beak tip)
- **Proportions:** height 1.05, width 0.95
- **Parts:** **huge beak** on `face.front`: taperedTube [0,0,0] [0,0,0.2] [0,−0.04,0.38] [0,−0.1,0.48], radius 0.13 → 0.03, accent colour, on its own pivot, with a yellow tip blob; light **throat bib** blob under the beak; hide `ctx.rig.mouth`; paws become **wings**: `ctx.rig.pawL.geometry.scale(0.5, 1.2, 1.5)` (same for pawR); orange feet: `ctx.rig.footL.material = ctx.kit.mat(accent)` (same for footR); 3 flat **tail feathers** fanned on `tail`.
- **Idle extras:** beak pivot nods with wobble; head (face) tilts curiously every few seconds.
- **Signature (≈1500 ms): drumroll with the beak.** 0–1100 ms fast pecking: beak pivot rotation.x oscillates (≈12 Hz, amplitude 0.25) and body.rx follows at half amplitude; 1100–1500 ms wings (paws) up, proud pose.

## Steps
1. Create `packages/art/src/characters/ciarla/i18n.it.json` with the keys `char.ciarla.name` = "Ciarla", `char.ciarla.animal` (Italian animal name) and `char.ciarla.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/ciarla/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'ciarla'`, `nameKey: 'char.ciarla.name'`, `animalKey: 'char.ciarla.animal'`, `enclosure: 14`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/ciarla/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a toucan at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
