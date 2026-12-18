---
id: T-ART-02
title: Animal "Dentone" the crocodile
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/dentone/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-02 · Dentone, the crocodile

## Goal
Add the playable 3D animal **Dentone** (crocodile) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/dentone/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `dentone` · **enclosure (zoo tag number):** 8
- **Palette:** body `#5DBB63`, light `#C9E8A0` (belly, under-snout), accent `#2F7D3A` (back ridges), extra `#FFFFFF` (teeth)
- **Proportions:** height 1.0, width 1.1 (squat)
- **Parts:** long **snout** on `face.front` (blob(0.2, 1.1, 0.55, 2.0), y −0.1, z +0.15, pointing forward) with 2 small dark nostrils on top of its tip; a separate **lower jaw** blob on its own pivot (so it can open); 6 small **square teeth** (BoxGeometry ≈0.03) along both sides of the snout; eyes sit higher: add +0.08 to `ctx.rig.eyeL.position.y` and `eyeR`; hide `ctx.rig.mouth`; 4 **back ridges** (cone, accent) on `back`; thick **tail** on `tail` lying on the ground: taperedTube [0,0,0] [0,−0.1,−0.25] [0,−0.18,−0.5] [0.08,−0.2,−0.75], radius 0.16 → 0.03.
- **Idle extras:** tail sways side to side (rotation.y = 0.25·sin(time/500)), jaw opens a little now and then.
- **Signature (≈1600 ms): tough guy, then crybaby.** Lean forward (rx 0.25) and snap the jaw open/closed 3 times fast (0–800 ms), then sit back (sy 0.9) and a cyan tear (blob, `ctx.kit.flat('#3FE0F0')`) slides down from one eye (900–1600 ms).

## Steps
1. Create `packages/art/src/characters/dentone/i18n.it.json` with the keys `char.dentone.name` = "Dentone", `char.dentone.animal` (Italian animal name) and `char.dentone.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/dentone/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'dentone'`, `nameKey: 'char.dentone.name'`, `animalKey: 'char.dentone.animal'`, `enclosure: 8`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/dentone/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a crocodile at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
