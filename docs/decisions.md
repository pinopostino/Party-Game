# Decisions log (one line each, dated)

- 2026-12-18 — Game is **3D** (low-poly toon, Three.js) instead of 2D Phaser. Characters are generated as code, no binary models in v1.
- 2026-12-18 — Characters are **runaway zoo animals** (Tromba, Birba, Dentone, Pennica, Ciarla, Molla, Spigolo, Diva). **No sweets** anywhere in the game.
- 2026-12-18 — Roster avoids lion, zebra, hippo, giraffe and penguins (too close to an existing zoo-escape franchise).
- 2026-12-18 — Character triangle budget raised from 2,000 to 4,000 (the base rig alone is ~1,900).
- 2026-12-18 — Autonomous protocol: claim = `card/<ID>` branch on origin, `tools/task.mjs finish` merges into main after verify. Human playtest happens on main afterwards (AGENTS.md §7.4).
- 2026-12-18 — Turborepo deferred: `pnpm -r verify` is enough until build times hurt.
- 2026-12-18 — Until `tools/gen-registry` exists (T-ARCH-02) the client discovers characters with Vite `import.meta.glob` — still zero shared files to edit when adding one.
