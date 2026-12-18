---
id: T-ART-03
title: Animal "Pennica" the sloth
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/pennica/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-03 · Pennica, the sloth

## Goal
Add the playable 3D animal **Pennica** (sloth) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/pennica/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `pennica` · **enclosure (zoo tag number):** 1
- **Palette:** body `#B89B7A`, light `#E8D9C2` (face mask), accent `#5C4632` (eye patches), extra `#3A2E24` (claws, nose)
- **Proportions:** height 1.15, width 1.0
- **Parts:** big light **face mask** on `face.front` (blob(0.3, 1.2, 0.9, 0.3)); dark **eye patches** behind each eye (elongated blobs tilted down-outward, rotation.z ±0.5) added to `ctx.rig.face` just behind the eye positions; small dark nose; 3 small **claws** (cone, extra) on each paw (`ctx.socket('paw.l')` / `'paw.r'`) pointing down-forward; messy hair tuft (3 tiny blobs) on `head.top`.
- **Idle extras:** everything slow: face tilts gently (`ctx.rig.face.rotation.z = 0.05·sin(time/1500)`); sleepy eyes: in animate set `eyeL.scale.y`/`eyeR.scale.y` to at most 0.6.
- **Signature (≈2400 ms): giant yawn, then falls asleep standing.** 200–900 ms a dark oval "yawn" blob over the mouth scales 0 → 1 while the body stretches (sy 1.1) and paws rise; 900–2400 ms eyes closed (scale.y 0.08), body tilts (rz 0.2) with slow breathing bob.

## Steps
1. Create `packages/art/src/characters/pennica/i18n.it.json` with the keys `char.pennica.name` = "Pennica", `char.pennica.animal` (Italian animal name) and `char.pennica.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/pennica/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'pennica'`, `nameKey: 'char.pennica.name'`, `animalKey: 'char.pennica.animal'`, `enclosure: 1`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/pennica/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a sloth at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
