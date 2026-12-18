---
id: T-ART-06
title: Animal "Diva" the flamingo
tier: C
area: art
priority: 20
depends: []
write: [packages/art/src/characters/diva/**]
verify: pnpm --filter @lunatici/art verify
model_hint: any model (DeepSeek, Nemotron, Qwen, …)
status: open
---
# T-ART-06 · Diva, the flamingo

## Goal
Add the playable 3D animal **Diva** (flamingo) to the roster, built on the shared bean rig.
It must be recognisable from its silhouette alone and it must always be moving.
The game finds it automatically: you only create files inside `packages/art/src/characters/diva/`.

## Read first (in this order)
1. `AGENTS.md` §3.3 (characters) and §3.4 (art direction)
2. `packages/art/src/characters/molla/index.ts` ← **your template: copy its structure**
3. `packages/art/src/characters/tromba/index.ts` ← second example (ears, trunk, particles)
4. `packages/art/src/rig/types.ts` (CharacterDef, BuildContext, SpeciesRig, AnimFrame)
5. `packages/art/src/rig/shapes.ts` (blob, taperedTube, cone, coin) and `packages/art/src/rig/anim.ts` (ClipDef, easing)

## Spec
- **id:** `diva` · **enclosure (zoo tag number):** 7
- **Palette:** body `#FF7EB6`, light `#FFC2DA` (cheeks, wing tips), accent `#1A1433` (beak tip), extra `#FFF4DC` (beak base)
- **Proportions:** height 1.15, width 0.85
- **Parts:** **bent beak** on `face.front`: taperedTube [0,0,0] [0,−0.02,0.12] [0,−0.12,0.2] [0,−0.22,0.18], radius 0.06 → 0.03, cream, with a dark tip blob at the end; hide `ctx.rig.mouth`; paws become **wings** (`pawL/pawR.geometry.scale(0.5, 1.2, 1.5)`); 2 curly feather tufts on `head.top`; small fluffy tail fan on `tail`.
- **One-leg stance:** in `animate`, when the clip is idle/win/signature, lift the right foot: `ctx.rig.footR.position.y += 0.18` and tuck it under the body (z −0.05).
- **Idle extras:** slow elegant sway, head feathers wobble.
- **Signature (≈1600 ms): pirouette.** On one leg, body.ry 0 → 4π (easing.easeInOut) over 0–1200 ms with wings open (paws out, y +0.2); 1200–1600 ms a theatrical bow (rx 0.4) and back.

## Steps
1. Create `packages/art/src/characters/diva/i18n.it.json` with the keys `char.diva.name` = "Diva", `char.diva.animal` (Italian animal name) and `char.diva.bio` (one cheeky Italian line, max 80 chars).
2. Create `packages/art/src/characters/diva/index.ts`: copy `molla/index.ts`, rename everything, set `meta` (`id: 'diva'`, `nameKey: 'char.diva.name'`, `animalKey: 'char.diva.animal'`, `enclosure: 7`) and the palette above.
3. Replace the body of `build(ctx)` with the species parts from the spec. Attach every part to a socket (`ctx.socket(...)`) or to a pivot `THREE.Object3D` on a socket, so it squashes with the body. Use `ctx.part(geometry, colour, parent)` for outlined parts.
4. Write `animate(frame)`: idle motion of ears/tail using `frame.time` and `frame.wobble`, plus the signature extras.
5. Write the `signature` ClipDef from the spec (copy the pattern of molla's).
6. Run `pnpm --filter @lunatici/art verify` until it is green. It checks: id/keys/i18n, unique enclosure, ≤ 4000 triangles, every animation runs with finite numbers, typecheck.
7. If you can, look at it: `pnpm dev` and open the printed URL (the "Lo zoo è scappato!" page shows every animal; "Mossa speciale" plays the signature).
8. `node tools/task.mjs finish`

## Rules
- Touch nothing outside `packages/art/src/characters/diva/` (finish refuses otherwise). If the rig is missing something you need, run `node tools/task.mjs block "<what is missing>"`.
- No new dependencies, no textures, no image or model files. THREE primitives + `../../rig/shapes` only.
- Every tuning number goes in a `TUNING` object at the top of the file.
- No sweets, no other franchise's designs (AGENTS.md §0, §3.3).

## Done when
- [ ] `pnpm --filter @lunatici/art verify` is green
- [ ] the silhouette reads as a flamingo at a glance
- [ ] ears/tail/etc. move in idle; the signature move matches the spec
