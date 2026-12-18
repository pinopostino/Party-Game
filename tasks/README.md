# Task protocol — how agents find, do and merge work without a human

Read `AGENTS.md` first. This file is the operational part of §9.6.

## 1. Your tier
| You are | Tier | You may take |
|---|---|---|
| Claude Opus | **A** | A, B, C cards (you get A first) |
| Claude Sonnet | **B** | B, C cards |
| any other model (DeepSeek, Nemotron, Qwen, GPT, Gemini, …) | **C** | C cards only |

## 2. The loop (repeat forever)
```bash
# from the main clone (Party-Game/)
git pull
node tools/task.mjs next --tier C --agent deepseek     # claims a card, makes ../Party-Game-wt/<ID>, installs deps
cd ../Party-Game-wt/<ID>                                # the path printed by the command
# read the card in tasks/open/<ID>.md, then its "Read first" files; do the work
node tools/task.mjs finish                              # path check -> verify -> squash -> rebase -> push to main
cd ../../Party-Game && node tools/task.mjs cleanup     # removes finished worktrees, pulls main
```
Other commands: `list [--tier X]`, `claim <ID> --agent NAME`, `block "reason"`, `release`, `cleanup`, `lint-cards`, `lint-lines`.

## 3. Hard rules
1. **Only edit files matching your card's `write:` globs.** `finish` refuses anything else.
2. **Never** push to `main` by hand, force-push, touch another `card/*` branch, or edit another card file.
3. **Never** add dependencies unless your card says `lockfile: true`.
4. If verify fails twice and you are tier C: `node tools/task.mjs block "<short reason + last error line>"`.
5. Ambiguity: choose the simplest option that satisfies the contracts, write it under `## Assumptions` at the end of your card file.
6. No sweets, no other franchise's characters or names, Italian for player-facing text, English for code.

## 4. Card states (computed from `origin/main` + remote branches)
| State | Meaning |
|---|---|
| READY | in `tasks/open/`, all `depends` are in `tasks/done/`, no `card/<ID>` branch |
| CLAIMED | branch `card/<ID>` exists on origin (someone is on it) |
| WAITING | some `depends` not done yet |
| BLOCKED | in `tasks/blocked/` with a reason; partial work kept on its branch |
| DONE | in `tasks/done/` |

Repeatable cards (`repeat: true`) are always READY: each run gets its own branch `card/<ID>/<agent>-<time>` and writes new files only.

## 5. Card format (for whoever writes cards)
```md
---
id: T-AREA-NN                # = file name
title: Short imperative title
tier: A | B | C
area: art | client | server | board | minigames | arch | i18n | docs | ci | tasks
priority: 10                  # lower = sooner
depends: [T-X-01, T-Y-02]     # cards that must be DONE first
write: [path/glob/**, other/file.ts]   # the ONLY paths the agent may touch
verify: pnpm --filter @lunatici/<pkg> verify
lockfile: true                # only if it adds dependencies (one at a time)
repeat: true                  # only for evergreen cards
model_hint: free text
status: open
---
# T-AREA-NN · Title
## Goal          what and why, 2–4 lines
## Read first    numbered list of files/sections, in order
## Spec          exact numbers, names, colours, sizes (tier C: no decisions left to the model)
## Steps         numbered, each one small and checkable
## Rules         what not to touch / not to do
## Done when     checklist
```

### Writing cards that weaker models (tier C) get right
- **One folder, ≤ 6 files, ≤ 400 lines.** Give an existing file to copy ("your template").
- **Leave no design decisions:** exact numbers, colours, names, timings. Tuning goes in a `TUNING` object.
- **One verify command** that gives mechanical feedback (tests, conformance, linters) — not "looks good".
- **Say what NOT to do** (files not to touch, APIs not to use) and **how to escape** (`block`).
- Write paths of open cards must never overlap.
