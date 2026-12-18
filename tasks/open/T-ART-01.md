---
id: T-ART-01
title: Animal "Birba" the monkey
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/birba/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-01 · Birba, the monkey

## Goal
Add the playable 3D animal **Birba** (monkey) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/birba/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `birba` · **enclosure (zoo tag number):** 5
- **Palette:** body `#A0673C`, light `#F2D2A9` (muzzle, inner ears, belly), accent `#E89A9A`, extra `#5A3A22` (nose)
- **Proportions:** height 1.05, width 1.0
- **Parts:** light muzzle blob on `face.front` (≈ blob(0.17, 1.3, 0.85, 0.6), y −0.06) with a small dark nose; round ears on `head.side.l/r` (blob(0.12, 1, 1, 0.45) + light inner blob 0.08); light belly patch on `belly`; long **curly tail** on `tail`: taperedTube through [0,0,0] [0,0.05,−0.2] [0,0.25,−0.35] [0,0.45,−0.3] [0,0.5,−0.18] [0,0.42,−0.12], radius 0.05 → 0.035.
- **Idle extras:** tail sways (rotation.z = 0.3·sin(time/400) + 0.6·wobble), ears twitch slightly.
- **Signature (≈1300 ms): backflip.** 0–150 ms crouch (sy 0.8); 150–900 ms body.y up to 0.9 while body.rx goes 0 → −2π (full backward flip), feetFollow 1; 900–1300 ms landing squash (easing.landCurve) and paws up. Tail curls tighter during the flip.

## Steps
1. Create `packages/art/src/characters/birba/i18n.it.json` with the keys `char.birba.name` = "Birba", `char.birba.animal` (Italian animal name) and `char.birba.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/birba/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'birba'`, `nameKey: 'char.birba.name'`, `animalKey: 'char.birba.animal'`, `enclosure: 5`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/birba/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a monkey at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
