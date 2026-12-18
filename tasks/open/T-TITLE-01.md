---
id: T-TITLE-01
title: Propose 10 alternative game titles with collision checks
tier: B
area: docs
priority: 40
depends: []
write: [docs/title-proposals.md]
verify: node tools/task.mjs lint-cards
model_hint: any model with web search
status: open
---
# T-TITLE-01 · Title proposals

## Goal
Propose 10 alternatives to the working title **LUNATICI** for a party board game where runaway zoo animals party at a luna park on the moon.

## Read first
1. `AGENTS.md` §1, §2, §3.1

## Steps
1. Create `docs/title-proposals.md` with a table: title, meaning (IT/EN), logo idea, collision check (web search: existing games/apps/trademarks with that name, with links), domain guess.
2. Include LUNATICI itself as row 0 with its collision check.
3. End with your top 3 and why. The Director decides; do not rename anything in code.
4. `node tools/task.mjs finish`

## Done when
- [ ] 10 proposals + LUNATICI, each with a real collision check
