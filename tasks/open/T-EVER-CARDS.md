---
id: T-EVER-CARDS
title: Card factory - write 3 new task cards so there is always work
tier: B
area: tasks
priority: 80
repeat: true
depends: []
write: [tasks/open/*.md]
verify: node tools/task.mjs lint-cards
model_hint: Claude Sonnet / Opus
status: open
---
# T-EVER-CARDS · Card factory (always available for tier A/B)

## Goal
Keep the queue full: at any moment there should be **≥ 5 READY tier-C cards** and **≥ 3 READY tier-B cards**.
Write **3 new cards** for the next most useful work of the current milestone (AGENTS.md §11), preferring work that tier-C models can do.

## Read first
1. `AGENTS.md` (all), especially §8.2 (who gets what), §8.3 (why small cards), §10 (minigame catalogue), §11 (milestones)
2. `tasks/README.md` (card format, writing rules for weaker models)
3. `node tools/task.mjs list` — what exists, what is READY/WAITING
4. The two best examples: `tasks/open/T-ART-01.md` (tier C) and `tasks/open/T-EVER-LINES.md`

## Steps
1. Pick 3 pieces of work that are not already a card (check ids and titles in open/done/blocked).
2. Create 3 NEW files `tasks/open/T-<AREA>-<NN>.md` (never edit existing cards). Pick numbers not used yet.
3. Each card: front-matter fields `id, title, tier, area, priority, depends, write, verify, status: open`, and sections `## Goal`, `## Read first`, `## Spec` (if needed), `## Steps`, `## Rules`, `## Done when`.
4. Write paths must not overlap with any open or claimed card. If a card adds a dependency, set `lockfile: true` and tier A.
5. Tier-C cards: one folder, ≤ 6 files, ≤ 400 lines, an existing file to copy as template, numbered steps, a single verify command.
6. `node tools/task.mjs lint-cards`, then `node tools/task.mjs finish`.

## Done when
- [ ] 3 new valid cards, lint-cards green, no overlapping write paths
