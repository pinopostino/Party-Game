---
id: T-ART-05
title: Animal "Spigolo" the rhino
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/spigolo/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-05 · Spigolo, the rhino

## Goal
Add the playable 3D animal **Spigolo** (rhino) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/spigolo/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `spigolo` · **enclosure (zoo tag number):** 9
- **Palette:** body `#9E9AA8`, light `#C9C5D1` (snout), accent `#F2A7C3` (inner ears), extra `#E8E2D0` (horns)
- **Proportions:** height 1.05, width 1.12
- **Parts:** light **snout** on `face.front` (blob(0.2, 1.2, 0.8, 0.9), y −0.08); **big horn** cone(0.09, 0.28) on top of the snout tilted forward-up, small second horn cone(0.05, 0.12) behind it; move `ctx.rig.mouth` to the bottom of the snout; small upright **ears** on `head.top` (blob(0.06, 0.8, 1.6, 0.5) at x ±0.25, tilted out) with pink inner; short tail with a dark tuft.
- **Idle extras:** ears flick quickly every 2–3 s (short rotation.z pulse), tail swishes.
- **Signature (≈1500 ms): charge + good-luck horns.** 0–500 ms lean forward (rx 0.3) and scuff a foot (footR.z oscillates); 500–800 ms dash forward (body.z +0.6) and back; 800–1500 ms raise the right paw making the Neapolitan "corna": two tiny finger blobs on `ctx.socket('paw.r')`, visible only during this phase.

## Steps
1. Create `packages/art/src/characters/spigolo/i18n.it.json` with the keys `char.spigolo.name` = "Spigolo", `char.spigolo.animal` (Italian animal name) and `char.spigolo.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/spigolo/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'spigolo'`, `nameKey: 'char.spigolo.name'`, `animalKey: 'char.spigolo.animal'`, `enclosure: 9`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/spigolo/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a rhino at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
