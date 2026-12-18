---
id: T-EVER-LINES
title: Write 12 new cheeky lines for the host, Blackout or the keeper
tier: C
area: i18n
priority: 90
repeat: true
depends: []
write: [packages/i18n/src/lines/*.it.json]
verify: node tools/task.mjs lint-lines
model_hint: any model
status: open
---
# T-EVER-LINES · Battute (always available)

## Goal
Add **12 new Italian lines** said by Zio Biglietto (host), Blackout (antagonist) or il Guardiano (zoo keeper).
This card is **repeatable**: many agents can do it at the same time because each writes its own new file.

## Read first
1. `AGENTS.md` §2 (tone) and §3.1 (world, characters)
2. `packages/i18n/src/lines/README.md` (key format, rules)
3. Every existing file in `packages/i18n/src/lines/` — **do not repeat jokes already there**

## Steps
1. Create ONE new file `packages/i18n/src/lines/<your-agent-name>-<yyyymmddhhmm>.it.json` (a JSON object).
2. Write 12 lines: at least 4 different `situation`s and at least 2 different `who`s. Max 80 characters each.
3. Run `node tools/task.mjs lint-lines` until green.
4. `node tools/task.mjs finish`

## Done when
- [ ] lint-lines green, 12 new keys, no duplicates, no sweets, nothing mean
