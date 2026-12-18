# Battute (host & antagonist lines)

One JSON file per contribution, never edit someone else's file: `<agent>-<yyyymmddhhmm>.it.json`.

Key format: `line.<who>.<situation>.<slug>` where
- `who` = `host` (Zio Biglietto, fast-talking fairground barker), `blackout` (sulky power-cut gremlin), `guardiano` (the zoo night keeper, only heard: whistle, torch, keys)
- `situation` = one of `welcome`, `roll`, `blue`, `red`, `luna`, `shop`, `duel`, `minigame-start`, `minigame-win`, `minigame-lose`, `last-turns`, `blackout-event`, `game-over`, `idle`

Value: Italian, max 80 characters, cheeky but never mean. Humour from southern Italian everyday life is welcome.
No sweets (forbidden in the whole game). Check with `node tools/task.mjs lint-lines`.
