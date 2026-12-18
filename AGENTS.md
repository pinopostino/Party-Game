# LUNATICI — Master Prompt & Game Bible for a Multi-Agent Build

> **Who reads this:** every LLM agent working on this repo (Claude Opus / Sonnet, OpenCode agents running DeepSeek, Nemotron and other models).
> **How to use it:** this file lives at the repo root as `AGENTS.md` (OpenCode reads it automatically; `CLAUDE.md` imports it for Claude Code). Every agent reads it in full before touching anything, then reads **its own Task Card** in `tasks/` (§9.6).
> **Language rule:** code, comments, commit messages, docs for agents → **English**. Everything the player sees (UI strings, character names, minigame titles) → **Italian**, routed through `i18n` files.

---

## 0. TL;DR for agents (read this even if you read nothing else)

> **START HERE — you never need a human to give you work.**
> 1. Know your tier: **Claude Opus = A**, **Claude Sonnet = B**, **every other model (DeepSeek, Nemotron, Qwen, GPT, …) = C**.
> 2. From the repo root run: `node tools/task.mjs next --tier <A|B|C> --agent <your-model-name>`
>    It claims a card for you (nobody else can take it), creates your own worktree + branch and tells you where to `cd`.
> 3. Read the card, then the files it lists under "Read first". Edit **only** the paths in its `write:` list.
> 4. Done → `node tools/task.mjs finish` (checks your paths, runs verify, merges into `main` by itself).
>    Stuck → `node tools/task.mjs block "what is missing"`. Then go back to step 2.
> Full protocol: `tasks/README.md` (§9.6). There is always a card for every tier (repeatable `T-EVER-*` cards).

1. You are building **LUNATICI**, an original, browser-first, online multiplayer **3D party board game** (2–4 players + bots), in the spirit of classic party board games: board + dice + coins + stars + minigames after every round. The players are **cartoon 3D animals that escaped from the zoo** to spend the night at the luna park.
1b. **No sweets anywhere.** No candy, cotton candy, gelato, sugar, cakes, pastries as characters, themes, props or minigame subjects. The Director does not like them.
2. **Never use Nintendo (or any other company's) names, characters, music, logos or art.** We copy *mechanics*, never *expression*. Every name, character and visual is ours.
3. The repo is split into **modules with strict ownership**. You only write inside the paths your **Task Card** lists. Everything else is read-only for you.
4. **Contracts are law.** Interfaces in `packages/shared/src/contracts/` are frozen. If you think a contract is wrong, you write an RFC (§9.4); you do **not** edit it.
5. A task is done only when the card's `verify` command passes **and** its "Done when" checklist is true. `node tools/task.mjs finish` enforces the first part.
6. If something is ambiguous: pick the simplest option that satisfies the contract and write it in the card file under `## Assumptions` (the card file travels with your merge). If you are truly blocked, run `node tools/task.mjs block "reason"` and take another card.
7. Small > clever. Boring, explicit, typed code. No new dependencies without an approved RFC.

---

## 1. Vision

**Pitch (IT):** *"Il luna park che non chiude mai. Tira il dado, frega gli amici, ruba le Lune."*

**Pitch (EN):** One night the power goes out at the city zoo, the enclosures click open, and the animals run off to the floating amusement park in the sky. Every board is a ride. You roll, you scheme, you play 40 chaotic minigames, and you steal Moons from your friends. Built for a group of friends who play together on the couch (TV + phones as controllers) or each from home (online).

**Design pillars** (every decision is judged against these, in this order):

1. **Friendship-ruining fun in 10 seconds.** Any minigame is understandable from a 3-line tutorial and a 5-second demo.
2. **Plays anywhere.** Phone, tablet, laptop, TV browser. Touch, mouse+keyboard, gamepad. Same game, same fairness.
3. **Fair online.** Latency must never decide who wins. (See netcode, §6.)
4. **Light.** First load < 8 MB gzipped, each minigame chunk < 250 KB gzipped incl. assets. Think "a DS cartridge", not "a AAA download". 3D is low-poly and toon-shaded, built from code: it must hold 60 fps on a mid-range phone (30 fps floor on the "basso" quality preset).
5. **Ours.** Inside jokes, our places, our faces. Personality over polish.

**Non-goals (v1):** public matchmaking with strangers, monetization, realistic/high-poly 3D, physics engines, voice chat, user-generated content.

---

## 2. Title & identity

- **Working title:** **LUNATICI** (Italian: "lunatics" + *luna park*). Subtitle: *Festa al Luna Park*.
- **Title agent task (T-TITLE-01):** propose 10 alternatives (Italian or Italian-English), each with: meaning, logo idea, collision check (web search for existing games/trademarks with the same name), domain availability guess. The Director decides. Until then, every string uses the i18n key `game.title`.
- **Tone:** cheeky, warm, a bit chaotic. The host talks like a fast-talking fairground barker. Humour from southern Italian everyday life is welcome (late regional trains, nonna's portions, the seafront at night), never mean-spirited.

---

## 3. World bible

### 3.1 The world: Lunatica

A crescent moon that hangs upside-down over a sea of clouds, right above the city. On it sits a **luna park that only opens at night**. Strings of light bulbs, neon signs, rides that are slightly alive. A long cable of light bulbs hangs down from the moon to the roof of the **Zoo Comunale**: that's how the animals climbed up.

**The premise:** every night, at closing time, Blackout cuts the zoo's power, the electric locks on the enclosures click open, and the animals sneak up to the luna park. They must be back in their enclosures before the keeper's morning round: that's why a party has a fixed number of turns.

- **Host:** **Zio Biglietto** — a living paper ticket stub in a top hat and bow tie, with a ticket-punch hole for a mouth. Lets the runaway animals in, runs the party, explains rules, sells Moons.
- **Antagonist:** **Blackout** — a sulky little power-cut gremlin, a ball of static darkness with a plug for a tail. He opened the cages, so he thinks the animals owe him. When he shows up the lights go out: he steals coins, swaps positions, flips spaces. Not evil, just jealous nobody invites him to parties.
- **Running gag:** **il Guardiano** — the night keeper, never fully seen (a torch beam, a whistle, a jangle of keys). Shows up in events and 1v3 minigames. Never a playable character, never a real threat.
- **Currency:** **Gettoni** (ride tokens) — the "coins".
- **Win condition:** **Lune** (Moons) — the "stars". Bought from Zio Biglietto for 20 Gettoni.

### 3.2 Boards (each board = one ride)

| # | Board | Gimmick | Ship in |
|---|---|---|---|
| 1 | **Molo Neon** (seafront boardwalk at night) | Tide rises every 3 turns and closes the lower path | M1 |
| 2 | **Treno Fantasma** (ghost train) | A train runs on a loop; landing on the tracks when it passes sends you back to the depot. The train is always "in ritardo" | M2 |
| 3 | **Montagne Russe Cosmiche** | One-way rail segments; a lever space flips the direction of a whole section | M4 |
| 4 | **Casa degli Specchi** | Mirror spaces teleport you to the mirrored space on the other side | v1.1 |
| 5 | **Ruota Panoramica** | Vertical board; the wheel rotates one notch each round | v1.1 |

### 3.3 Characters: the Lunatici

**Runaway zoo animals.** Chubby, toy-like **3D cartoon animals** that sneaked out of the Zoo Comunale. Each still wears its **yellow zoo ear tag** with its enclosure number (e.g. "RECINTO 07"): the shared visual signature of the cast.

**Shared 3D rig and shape language (MANDATORY for every character):**
- Body: one rounded **bean** (body and head in one piece, wider at the bottom), ~1 : 1.1 width : height, built from Three.js primitives (sphere/capsule/lathe) merged into one geometry.
- **No arms, no legs.** Two **floating paws** and two **floating feet**, detached from the body. Animation is cheap (move 5–7 parts procedurally), one rig serves every animal, and it reads well on a 5-inch phone.
- **Species parts** attach to named sockets on the bean: `head.top`, `head.side.l/r` (ears), `face.front` (snout, trunk, beak, horn), `back` (shell, pouch), `tail`. A character = rig + species parts + colours.
- Big eyes (white sclera, dark pupil, one highlight), small mouth, optional blush.
- Must be recognisable as a **silhouette** alone (the species part does the work).
- Budget: ≤ 4,000 triangles per character (the base rig uses ~1,900; outlines not counted), ≤ 6 colours, no textures (colour only; stripes/spots as extra geometry or vertex colours).
- **It moves.** Every character ships the shared procedural animation set (§3.4): `idle`, `walk` (hop), `jump`, `land` (squash & stretch), `hit`, `win`, `lose`, `sleep`, plus its own `signature` move used in the victory pose.

**Launch roster (8):**

| Name | Animal | Body colour | Species parts | Personality / signature move |
|---|---|---|---|---|
| **Tromba** | baby elephant | `#8FA3C7` grey-blue | big flappy ears + trunk | gentle giant, sentimental / sprays a fountain of water from the trunk |
| **Birba** | monkey | `#A0673C` brown | round ears, curly tail | prankster, never still / backflip and hangs from its tail |
| **Dentone** | crocodile | `#5DBB63` green | long snout with square teeth, ridge on the back | acts tough, actually a crybaby / snaps the jaws, then a crocodile tear |
| **Pennica** | sloth | `#B89B7A` sand | eye patches, three-claw paws | chill, always napping / yawns huge and falls asleep standing |
| **Ciarla** | toucan | `#26232E` black + orange beak `#FF8A2A` | huge striped beak, tiny wings as paws | chatterbox, gossip / drumroll with the beak |
| **Molla** | kangaroo | `#E08A4C` rust | tall ears, pouch, thick tail | hyperactive, loves jumping / bounces on the tail and pulls a Gettone out of the pouch |
| **Spigolo** | rhino | `#9E9AA8` stone | horn, small ears | stubborn, superstitious / charges headfirst and does the "corna" for good luck |
| **Diva** | flamingo | `#FF7EB6` pink | long neck (short, chibi), beak, one-leg stance | dramatic, elegant / pirouette on one leg |

**Customisation (v1):** each player has a **profile skin** = animal + 1 of 6 colour variants + 1 hat from a shared hat list (hats attach to `head.top` on every animal) + a **victory emote**. Later: a "faccia mia" mode where accessories mimic the real friend (glasses, beard, hairstyle).

**IP guard:** the zoo-escape premise is generic; the cast must not mirror any existing franchise's cast or designs. Do not add lion, zebra, hippo, giraffe or penguins to the roster.

### 3.4 Art direction

- **Low-poly toon 3D, generated as code.** All characters, props and board pieces are parametric **Three.js** meshes built in TypeScript (`packages/art`). Agents can generate, diff and review them as text; no binary models in v1. Imported glTF models (CC0 only) need an approved RFC and a line in `assets/CREDITS.md`.
- **Rendering:** `MeshToonMaterial` with a shared 3-step gradient, Ink-coloured **outlines** via the inverted-hull method (back-face, 4% scale-up), one directional key light + hemisphere fill, coloured neon point lights only where they matter (max 4 per scene). Quality presets `basso / medio / alto` (pixel ratio, shadows on/off, outline on/off), auto-picked from the first 2 s of frame times.
- **Camera:** the board uses a 3/4 top-down perspective camera that follows the active player. Minigames choose their own camera, but the default is fixed 3/4 so every player sees the same thing.
- **Characters on screen:** HUD portraits are rendered from the same 3D models into small offscreen thumbnails at boot (no separate 2D art).
- **Palette (tokens in `packages/art/src/tokens.ts`):**
  - Night `#1A1433` (Ink / outlines / darkest bg), Dusk `#2B2160`, Violet `#4B3A9E`
  - Neon Pink `#FF4FA3`, Neon Cyan `#3FE0F0`, Bulb Yellow `#FFD23F`, Ticket Cream `#FFF4DC`
  - Board spaces: Blu `#3D7BFF` (+3), Rosso `#FF4E5B` (−3), Evento `#3FD07A`, Blackout `#120E24` with a cyan zigzag, Bancarella (shop) `#FFB23F`, Duello `#B46BFF`
- **Type:** display **Fredoka** (rounded, bold), body **Nunito**. Both OFL, self-hosted.
- **Lighting language:** the world is dark; important things *glow*. Interactive elements always have a neon rim. Strings of light bulbs frame every screen.
- **Motion:** characters are animated **procedurally** (`packages/art/src/rig/anim.ts`): each clip is a pure function `(t, params) → part transforms` (position/rotation/scale of body, paws, feet, ears, tail). Squash & stretch on every landing, idle bob 1.2 s loop, ears and tails follow with a small spring lag, blink every 3–5 s. UI: 120–200 ms ease-out-back. Animation is **cosmetic only**: no sim may ever read it.
- **Audio:** fairground organ + synthwave. CC0 / licensed packs only, every file listed in `assets/CREDITS.md`.

---

## 4. Game rules (the Party mode)

### 4.1 Setup
- 2–4 humans, empty seats filled by **bots** (easy / normal / hard). Always 4 pawns on the board.
- Turns: 10 / 15 / 20 (host picks). Start: 10 Gettoni each, 0 Lune.
- Turn order: a quick "roll for order" (highest first).

### 4.2 Round flow (server state machine, see §6.2)
1. Each player in order: **use item (optional) → roll d10 (1–10) → move → branch choices at junctions → space effect.**
   - Passing the Moon space: offered to buy a Luna for 20 Gettoni (can buy only 1 per pass).
2. After all 4 have moved: **minigame**. Format is decided by the *colour* of the last space each player landed on (blue-ish vs red-ish):
   - 4 same → **FFA (4 giocatori)**; 3 vs 1 → **1 contro 3**; 2 vs 2 → **2 contro 2**.
   - Grey spaces (event/shop/etc.) are assigned a random colour.
3. Rewards: winner(s) **+10 Gettoni** (2v2: each winner +10; 1v3: solo wins +15, team wins +5 each). FFA coin minigames pay what you collected.
4. Last 5 turns: **"Ultimo Giro"** — Zio Biglietto announces standings; red spaces become −6, blue +6.

### 4.3 Spaces
| Space | Effect |
|---|---|
| Blu | +3 Gettoni |
| Rosso | −3 Gettoni (min 0) |
| Evento (green) | board-specific event |
| Bancarella | shop: buy 1 item |
| Blackout | random Blackout event from a weighted table (steal 10 from leader, swap two players, move the Moon, …) |
| Duello | challenge another player to a **Duel minigame**, both bet up to 10 Gettoni |
| Luna | (passing) buy a Luna |

### 4.4 Items (max 3 held)
Dado Doppio (roll 2 dice), Dado Truccato (choose 1–6), Tubo Teletrasporto (go next to the Moon), Calamita Gettoni (steal 5 from a player you pass), Lucchetto (next player who lands on your space pays you 5), Torcia Anti-Blackout (cancel one Blackout event).

### 4.5 End of game
Bonus Lune: pick 3 from a pool (Minigame Star = most minigame wins, Ricco = most Gettoni ever held, Sfortunato = most red spaces, Viaggiatore = most spaces moved, Shopping = most coins spent). Ranking: Lune, then Gettoni, then a final tie-break dice roll.

---

## 5. Modes

| Mode | Description | Milestone |
|---|---|---|
| **Party** | the board game above | M1 |
| **Divano (couch)** | one screen (TV/laptop) shows the game, each phone joins the room as a **controller** by scanning a QR. The same server is used; the "screen" is just a spectator client with the big view | M2 |
| **Online** | everyone on their own device, private room with a 5-letter code | M1 |
| **Minigiochi liberi** | pick any unlocked minigame, play best-of-N | M2 |
| **Ranked tra amici** | private friend league. Glicko-2 rating updated after every Party (placement) and every Duel. Seasons of 6 weeks | M3 |
| **Sfida del Giorno** | one minigame, one seed, same for everyone each day (seed = hash(date, salt)). Best score per player, group leaderboard, streaks | M3 |
| **Evento della Settimana** | rotating board + a modifier ("dadi solo pari", "Blackout ogni turno", "monete doppie") | M3 |
| **Offline** | PWA, playable vs bots with no network. **LAN without internet** = one laptop runs the server locally (`pnpm start:lan`), others connect to its LAN IP. Results are stored and synced to the ranked league when online | M4 |

**Honesty note for the Meta team:** offline/LAN results cannot be made cheat-proof. They are signed by the host server key and accepted only into the friends league; that is acceptable for this project.

---

## 6. Technical architecture

### 6.1 Stack (browser-first, chosen because every model writes great TypeScript)

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript (strict)** everywhere | one language for client, server, shared sims |
| Monorepo | **pnpm workspaces** + Turborepo | per-package `verify` scripts, caching |
| Client engine | **Three.js** (latest stable at M0 start, pinned) | the most-documented web 3D library, every model knows it; we use only core + `examples/jsm` addons, no framework on top |
| Client UI (menus, HUD, lobby) | **Preact** + plain CSS modules, mounted over the canvas | cheap, easy for any model |
| Server | **Node 22 LTS** + **Colyseus** (latest stable at M0 start) | authoritative rooms, state sync, reconnection built in |
| DB | **Postgres** + Drizzle ORM | accounts, ranked, daily scores |
| Tests | Vitest (unit, sim), Playwright (4 headless browsers e2e) | |
| Deploy | Docker image (server serves the client static build too) on one small VPS behind Caddy (auto HTTPS) | |
| PWA | Vite PWA plugin | install on home screen, offline vs bots |

Pin exact versions in M0 (task T-ARCH-01) and record them in `docs/VERSIONS.md`. Agents never bump versions.

### 6.2 Repo layout and ownership

```
lunatici/
├─ AGENTS.md                      # this file (Director only)
├─ docs/
│  ├─ VERSIONS.md                 # Architecture lead
│  ├─ rfc/NNN-title.md            # anyone may ADD; Director approves
│  └─ decisions.md                # Director
├─ tasks/                         # Task Cards (Orchestrator writes, workers read)
│  └─ T-XXX-NN.md
├─ packages/
│  ├─ shared/                     # Architecture lead
│  │  └─ src/
│  │     ├─ contracts/            # FROZEN interfaces (Director approves changes)
│  │     ├─ rng.ts                # seeded PRNG (mulberry32 / sfc32)
│  │     ├─ fixed.ts              # fixed-point math + trig lookup tables
│  │     ├─ input.ts              # abstract input model
│  │     └─ rules/                # pure board-game rules (Board lead)
│  ├─ art/                        # Art lead
│  │  └─ src/{tokens.ts, toon.ts, rig/{bean.ts, anim.ts}, characters/<id>/, props/, hats/}
│  ├─ boards/                     # Board lead
│  │  └─ src/<boardId>/{board.json, events.ts, theme.ts}
│  ├─ minigames/                  # Minigame lead
│  │  └─ src/
│  │     ├─ _template/            # golden reference minigame (read-only for workers)
│  │     ├─ _conformance/         # test suite every minigame must pass
│  │     └─ <minigameId>/         # ONE FOLDER PER MINIGAME, ONE OWNER
│  │        ├─ meta.ts
│  │        ├─ sim.ts             # deterministic logic (shared by client + server)
│  │        ├─ scene.ts           # Three.js view (client only, reads sim state, never writes it)
│  │        ├─ bot.ts             # bot input generator
│  │        ├─ i18n.it.json
│  │        └─ sim.test.ts
│  └─ i18n/                       # strings not owned by a minigame
├─ apps/
│  ├─ client/                     # Client lead
│  └─ server/                     # Netcode lead
│     └─ src/{rooms/, party/, minigame-host/, meta/}
└─ tools/
   ├─ gen-registry.ts             # generates minigame/board/character registries
   └─ lint-rules/                 # custom ESLint rules (no Math.random in sims, etc.)
```

**Registries are generated, never hand-edited.** `tools/gen-registry.ts` scans `packages/minigames/src/*/meta.ts`, `packages/boards/src/*/board.json` and `packages/art/src/characters/*/` and writes `*.generated.ts` (git-ignored; generated in `prebuild` and CI). **Adding a minigame touches zero shared files.** This is what lets 10 agents work in parallel without merge conflicts.

### 6.3 Party server state machine (Netcode lead)

```
LOBBY → ORDER_ROLL → TURN(player i) → [ITEM_PHASE → ROLL → MOVING ⇄ BRANCH_CHOICE → SPACE_EFFECT → (SHOP | DUEL_SETUP | BLACKOUT_EVENT)?]
      → (next player | ROUND_END) → MINIGAME_SELECT → MINIGAME_INTRO → MINIGAME_PLAY → MINIGAME_RESULTS
      → (next round | FINAL_BONUS → GAME_OVER)
```
- All randomness from the room's seeded RNG; the seed is stored so any match can be replayed for debugging.
- Every phase has a timeout (default 20 s for a choice) after which the bot policy acts for that player.
- Disconnected player: seat reserved 90 s, bot takes over, human can reclaim the seat at any phase boundary.

### 6.4 Netcode for minigames — two models

Every minigame declares exactly one `netModel`. **This choice decides which model tier may build it** (§8).

**A) `parallel` — "everyone plays their own copy"** (≈70% of minigames; races, reflex, timing, memory, aim at shared targets)
1. Server sends `{ seed, startAt }` where `startAt` is in server time. Clients convert using the clock offset (NTP-style ping, median of 8 samples, re-sampled every 10 s).
2. Each client runs `sim` locally at a **fixed 60 Hz tick**, records its **input per tick** (run-length encoded), shows other players as **ghosts** from their periodically broadcast progress (cosmetic only).
3. At the end the client sends its input log. **The server replays the log with the same `sim` and the same seed** and computes the authoritative score. The client's own score claim is ignored.
4. Hence the hard rule: `sim.ts` must be **bit-for-bit deterministic across browsers** (Chrome V8, Safari JavaScriptCore, Firefox SpiderMonkey):
   - no `Math.random`, `Date.now`, `performance.now`, `Math.sin/cos/tan/atan2/pow/exp/log/sqrt` inside `sim.ts` → use `shared/rng.ts` and `shared/fixed.ts` (fixed-point 16.16 integers, trig via lookup tables, integer sqrt).
   - no iteration over object keys with unspecified order; use arrays.
   - no floats in state; integers only (fixed-point).
   - Enforced by ESLint rule `lunatici/deterministic-sim` and by the conformance test (§7.3).

**B) `shared` — "we touch each other"** (≈30%; sumo pushing, contested coins, 1v3 hunters, team games)
1. **Server runs `sim`** at 30 Hz. Clients send abstract inputs at 30 Hz (latest-wins).
2. Server broadcasts snapshots at 20 Hz (Colyseus schema state).
3. Clients render remote entities with a 100 ms interpolation buffer. Local player: client-side prediction + reconciliation **only if** the Netcode lead provides the helper (`minigame-host/predict.ts`); otherwise no prediction.
4. Same determinism rules still apply to `sim.ts` (so bots and tests can run headless), but cross-browser bit-equality is not required.

### 6.5 Abstract input (packages/shared/src/input.ts)

Minigames **never** read the keyboard, touch or gamepad directly. They read:

```ts
export interface InputFrame {
  stick: { x: number; y: number }; // fixed-point, each in [-65536, 65536]
  a: boolean;                       // primary (tap / Space / J / gamepad A)
  b: boolean;                       // secondary (K / gamepad B)
  aPressed: boolean;                // edge: became true this tick
  bPressed: boolean;
  pointer?: { x: number; y: number; down: boolean }; // only if meta.controls.pointer === true, in sim coordinates
}
```
The client maps: **touch** → virtual stick (left half) + A/B buttons (right half) or direct pointer; **keyboard** → WASD/arrows + Space/J + K; **gamepad** → left stick + A/B. Every minigame must be fully playable with *each* of those alone.

### 6.6 Contracts (packages/shared/src/contracts/minigame.ts) — FROZEN after M0

```ts
export type MinigameFormat = 'ffa' | '1v3' | '2v2' | 'duel';
export type NetModel = 'parallel' | 'shared';
export type Archetype =
  | 'mash' | 'reflex' | 'timing' | 'arena' | 'race' | 'collect'
  | 'aim' | 'memory' | 'observe' | 'luck' | 'asymmetric' | 'coop' | 'physics';

export interface MinigameMeta {
  id: string;                    // kebab-case, equals folder name
  titleKey: string;              // i18n key, e.g. "mg.martello-matto.title"
  format: MinigameFormat;
  netModel: NetModel;
  archetype: Archetype;
  durationMs: number;            // hard cap, 15_000–60_000
  controls: { stick: boolean; a: boolean; b: boolean; pointer: boolean };
  tutorialKeys: [string, string, string]; // exactly 3 lines
  coinMinigame: boolean;         // pays what you collect instead of +10
  inspiredBy?: string;           // free text for designers, never shown in game
}

export interface SimContext {
  seed: number;
  playerCount: 2 | 3 | 4;
  /** team index per player, e.g. [0,1,1,1] for 1v3 */
  teams: number[];
  tickHz: 60 | 30;
}

/** netModel = 'parallel': one instance per player */
export interface ParallelSim<S> {
  init(ctx: SimContext, playerIndex: number): S;
  step(state: S, input: InputFrame): S;       // pure, no mutation of input
  isDone(state: S): boolean;
  score(state: S): number;                    // higher is better, integer
  progress(state: S): number;                 // 0..65536, for ghosts/UI
}

/** netModel = 'shared': one instance for the whole room */
export interface SharedSim<S> {
  init(ctx: SimContext): S;
  step(state: S, inputs: InputFrame[]): S;    // inputs[playerIndex]
  isDone(state: S): boolean;
  /** placement groups, best first: [[2],[0,3],[1]] means p2 first, p0+p3 tied */
  ranking(state: S): number[][];
}

export interface MinigameModule<S = unknown> {
  meta: MinigameMeta;
  sim: ParallelSim<S> | SharedSim<S>;
  bot: (state: S, playerIndex: number, difficulty: 0 | 1 | 2, rng: () => number) => InputFrame;
}
// scene.ts exports: `export function createView(api: SceneApi): MinigameView` (see contracts/scene.ts)
```

Similar frozen contracts (written in M0): `contracts/board.ts` (board JSON schema + `BoardEvents`), `contracts/character.ts` (`buildCharacter(skin): CharacterRig` with `rig.root: THREE.Group`, `rig.play(clip)`, `rig.update(dtMs)`, `rig.socket(name)`), `contracts/protocol.ts` (room messages), `contracts/scene.ts` (what a minigame view may call: `api.getInput()`, `api.getState()`, `api.sfx(id)`, `api.scene` (a THREE.Scene owned by the host), `api.camera`, `api.character(playerIndex)`, `api.ghosts()`, `api.quality`).

---

## 7. Quality gates

### 7.1 `pnpm verify` (per package, run by every agent before opening a PR)
`typecheck` → `lint` (incl. custom rules) → `vitest` → `size-limit` (bundle budget) → package-specific checks.

### 7.2 CI on every PR
All of the above for touched packages + `gen-registry` + full `pnpm build` + Playwright smoke test (4 browsers join a room, play 1 round with bots, no console errors).

### 7.3 Minigame conformance suite (auto-runs for every folder in `packages/minigames/src`)
1. `meta.id === folder name`, all i18n keys exist, 3 tutorial lines, duration in range.
2. **Determinism:** 200 random seeds × random input logs → running the sim twice gives identical state hashes.
3. **Termination:** with idle input and with bot input, `isDone` becomes true within `durationMs`.
4. **Bots:** hard bot beats easy bot in ≥ 70% of 200 seeded runs (proves the difficulty knob works).
5. **Score sanity:** scores are integers, within the min/max declared in `sim.test.ts`.
6. **Budget:** folder chunk ≤ 250 KB gzipped.
7. **Forbidden APIs:** none (lint rule).
8. **Format coverage:** works for 2, 3 and 4 players (ffa) or exactly the declared teams.

### 7.4 Human gate
To keep agents autonomous, work merges into `main` as soon as `verify` is green. The Director (human) then playtests on `main` (phone **and** laptop) and records the verdict in `docs/playtest.md`: ✅ ship / 🔁 tune (the Orchestrator turns the notes into a new card) / ❌ cut (the Orchestrator writes a removal card). A minigame is only enabled in Party mode after ✅.

---

## 8. Agent organisation

### 8.1 Roles

| Role | Who | Owns (write access) | Responsibilities |
|---|---|---|---|
| **Director** | the human (Giuseppe) | `AGENTS.md`, `docs/decisions.md`, approves RFCs, playtest verdicts | taste, scope, final say |
| **Orchestrator** | Claude Opus | `tasks/`, `docs/plan.md` | turns milestones into Task Cards, keeps the queue full for every tier, unblocks `tasks/blocked/`, keeps the dependency graph, also takes tier-A cards |
| **Architecture lead** | Claude Opus | `packages/shared/` (except `rules/`), `tools/`, root configs, `docs/VERSIONS.md` | contracts, determinism utilities, lint rules, CI |
| **Netcode lead** | Claude Opus | `apps/server/` | rooms, party state machine, minigame host, clock sync, replay validation, reconnection |
| **Client lead** | Claude Sonnet | `apps/client/` | boot, lobby, HUD, input mapping, scene host, PWA, couch/controller mode |
| **Board lead** | Claude Sonnet | `packages/shared/src/rules/`, `packages/boards/` | rules engine, board JSON, board events, bots on the board |
| **Art lead** | Claude Sonnet (+ Opus review) | `packages/art/` | 3D bean rig, procedural animation clips, toon material + outlines, tokens, animals, props, hats |
| **Minigame lead** | Claude Sonnet | `packages/minigames/src/_template/`, `_conformance/` | golden template, conformance suite, reviews of every minigame PR |
| **Meta lead** | Claude Sonnet | `apps/server/src/meta/`, DB schema | accounts, ranked (Glicko-2), daily challenge, weekly event |
| **Workers** | OpenCode agents (DeepSeek, Nemotron, other open models) and Sonnet | exactly the paths in their Task Card | build one minigame / one character / one board / one test suite at a time |
| **Reviewer** | a *different* model from the author (Sonnet reviews open-model work; Opus reviews Sonnet's netcode) | comments only | checklist review (§9.3) |
| **QA agent** | Sonnet | `tests/e2e/` | Playwright scenarios, bug reports as Task Cards |

### 8.2 Model routing (which tier gets which task)

| Tier | Models | Gets |
|---|---|---|
| **A** | Claude Opus | contracts, architecture, netcode core, replay validation, security, any cross-module change, reviews of tier-B netcode |
| **B** | Claude Sonnet | leads' work, `shared` netModel minigames, rules engine, art rig, UI flows, meta systems |
| **C** | DeepSeek, Nemotron, other OpenCode models | `parallel` minigames from the template, characters from the rig, hats/props, board JSON + events, i18n, unit tests, bots for existing sims |

**Escalation:** a tier-C task that fails `verify` twice, or fails review twice, is reassigned one tier up with the failure logs attached. No third attempt at the same tier.

### 8.3 Why this works with weaker models
- Every tier-C task is a **fill-in-the-template** task: copy `_template/`, rename, change the logic in clearly marked `// TODO(worker)` blocks, run a single command to know if you are done.
- Interfaces are tiny and typed; the conformance suite gives **mechanical, unambiguous feedback**.
- Each card fits in one context window: ≤ 400 lines of new code, ≤ 6 files, and lists exactly which files to read.

---

## 9. Process

### 9.1 Git
- `main` is always green and playable.
- One **git worktree + branch per Task Card**: `card/T-MG-07`, created by `tools/task.mjs` in the sibling folder `../Party-Game-wt/<ID>`.
- Commits: Conventional Commits (`feat(mg-pesca): …`). `finish` squashes your work into one commit.
- **Merging is automatic and conflict-free by design:** `finish` rebases on the latest `main`, re-runs verify if `main` moved, and fast-forwards `main`. Because every card's write paths are disjoint and registries are generated, rebases never conflict. Cards that change `pnpm-lock.yaml` are marked `lockfile: true` and only one of them can be claimed at a time.
- Never force-push, never push to someone else's `card/*` branch, never edit files outside your card. Never add `Co-Authored-By` or AI attribution lines to commits.

### 9.2 Task Card template (`tasks/open/T-<AREA>-<NN>.md`)

The real format (front-matter + sections) is in `tasks/README.md`; `node tools/task.mjs lint-cards` checks it. The content below shows the level of detail a tier-C card needs.

```md
# T-MG-07 · Minigame "Pesca delle Paperelle"
- Tier: C   · Suggested model: DeepSeek (OpenCode)   · Reviewer: Sonnet
- Depends on: T-ARCH-03 (contracts), T-MG-00 (template)
- Write paths (ONLY these):  packages/minigames/src/pesca-paperelle/**
- Read first (in this order): AGENTS.md §6.4–6.6, packages/minigames/src/_template/**, packages/shared/src/{rng,fixed,input}.ts, packages/shared/src/contracts/scene.ts
- Goal: FFA, netModel parallel. Each player has their own pond with the SAME duck stream (same seed). Ducks carry values 1/3/5 and one golden duck worth 10. Press A to drop the hook; the hook goes down 0.6 s and catches the duck under it. 30 s. Score = sum of values.
- Feel targets: first catch within 3 s; ~12 catches per game for a good player; the golden duck appears 2× per game at random times.
- Bot: easy drops at random; normal waits for any duck under the hook; hard prefers 5s and the golden duck.
- Acceptance:
  - [ ] `pnpm --filter @lunatici/minigames verify` green
  - [ ] conformance suite green for `pesca-paperelle`
  - [ ] playable with touch only, keyboard only, gamepad only (record a 10 s clip or screenshots per input in the PR)
  - [ ] 3 tutorial lines in Italian, ≤ 60 chars each
- Out of scope: new shared utilities, art for characters, sounds (use api.sfx ids from the existing list)
- If blocked: write packages/minigames/src/pesca-paperelle/BLOCKED.md explaining what contract is missing, then stop.
```

### 9.3 Review checklist (Reviewer agent)
1. Only allowed paths changed? (`git diff --name-only` vs card)
2. Contract respected, no `any`, no `// @ts-ignore`?
3. Determinism rules respected in `sim.ts`?
4. Readable: functions < 40 lines, named constants for every tuning number (at the top of `sim.ts` in a `TUNING` object)?
5. i18n: zero hard-coded player-facing strings?
6. Does the bot actually play, and does difficulty matter?
7. Tests meaningful (not just "it runs")?
Verdict: `APPROVE` / `CHANGES` with a numbered list. Max 2 review rounds before escalation.

### 9.4 RFCs
`docs/rfc/NNN-short-title.md` with: Problem, Proposal (with the exact diff to the contract), Alternatives, Impact (which packages/cards change). Only the Director approves; the Architecture lead applies it; the Orchestrator updates affected cards.

### 9.5 Orchestrator loop (self-prompt for Claude Opus)

```
You are the Orchestrator for LUNATICI. Each session:
1. Read AGENTS.md, docs/plan.md, docs/decisions.md, docs/playtest.md; run `node tools/task.mjs list`.
2. tasks/blocked/: read each reason. Fix the missing piece yourself, or rewrite the card (raise its tier per §8.2
   escalation, link the partial-work branch), move it back to tasks/open/ and delete its card/<ID> branch.
3. Queue health: if fewer than 5 READY tier-C or 3 READY tier-B cards, write new ones (as in T-EVER-CARDS).
   Split any card that exceeds 400 LOC / 6 files. Make write paths disjoint.
4. CLAIMED cards whose claim is older than 48 h with no new commits: delete the branch so the card is free again.
5. Playtest notes → new tune/fix cards. Record every decision in docs/decisions.md (one line, dated).
6. Then take a tier-A card yourself with `node tools/task.mjs next --tier A --agent claude-opus`.
7. End with a status report for the Director: merged, in progress, blocked (with reason), next 5 READY cards,
   and anything that needs a human decision (titles, cuts, playtest verdicts).
```

### 9.6 Autonomous work protocol (every agent)

Full rules in `tasks/README.md`. In short:
- **Lock = branch.** A card is taken when `card/<ID>` exists on GitHub. `tools/task.mjs` creates it atomically, so two agents can never hold the same card.
- **State lives in folders on `main`:** `tasks/open/` (READY / WAITING on `depends`), `tasks/done/`, `tasks/blocked/`. `finish` moves your card to `done/` in the same commit as your work.
- **Tiers:** an agent may take cards of its tier or lower (A → A/B/C, B → B/C, C → C only). `next` gives you the hardest card you are allowed to do.
- **Always work available:** repeatable cards (`repeat: true`, e.g. `T-EVER-LINES` for tier C, `T-EVER-CARDS` for tier A/B) never run out and never collide, because each run writes new files.
- **Escalation:** a tier-C agent that fails verify twice on the same card runs `block`; the Orchestrator re-tiers it.

---

## 10. Minigame catalogue (launch = 40)

`P` = parallel, `S` = shared. *Inspired by* = mechanic reference for designers only (never shown to players, never copy names or art).

### 10.1 Tutti contro tutti (FFA) — 22

| # | id | Titolo | Net | Archetype | One-line design | Inspired by (mechanic) |
|---|---|---|---|---|---|---|
| 1 | martello-matto | Martello Matto | P | mash | Mash A to knock segments off a stacked totem of zoo crates; first to clear wins | segment-smashing mash games |
| 2 | ferma-la-bestia | Ferma la Bestia | P | reflex | A ghost-train monster rushes at you in the dark; stop it as close as possible without getting caught | "stop the charging enemy" flashlight game |
| 3 | conta-palloncini | Conta i Palloncini | P | observe | Balloons of mixed colours float by; count the pink ones | "count the passing enemies" |
| 4 | specchio-uscita | Specchio d'Uscita | P | memory | Pick the right mirror on each floor; wrong ones bounce you back | "find the right door each floor" |
| 5 | autoscontro-sumo | Autoscontro Sumo | S | arena | Bumper cars on a round platform; push others off | ball/bumper pushing arenas |
| 6 | pista-saponata | Pista Saponata | P | race | Slippery soap-slide race with ghosts of rivals | ice race games |
| 7 | piastrelle-fondenti | Piastrelle Fondenti | S | arena | Tiles light up and melt; last standing wins | hex/tile-falling games |
| 8 | pioggia-gettoni | Pioggia di Gettoni | S | collect | Tokens rain from a broken slot machine; grab more (coin minigame) | coin shower collect games |
| 9 | gonfia-palloncino | Gonfia il Palloncino | P | timing | Rotate the stick in rhythm to pump up the biggest balloon without popping it | crank/rotate games |
| 10 | tiro-barattoli | Tiro ai Barattoli | P | aim | Shooting gallery with the same can pattern for everyone | target-shooting galleries |
| 11 | banda-del-luna-park | La Banda del Luna Park | P | timing | Rhythm: hit A/B on the beat of the organ | rhythm minigames |
| 12 | memoria-giostra | Memoria della Giostra | P | memory | Carousel horses light in sequence; repeat it, it grows | Simon-style sequence |
| 13 | trova-intruso | Trova l'Intruso | P | observe | Grid of lookalike Lunatici; tap the different one, 5 rounds | odd-one-out |
| 14 | salto-della-fune | Salto della Fune | P | timing | Jump rope that speeds up; last to trip wins | jump rope survival |
| 15 | montagne-russe | Montagne Russe | P | race | Lean into curves at the right time to keep speed | lean/balance racers |
| 16 | pesca-paperelle | Pesca delle Paperelle | P | collect | Hook ducks with values from the same stream (coin minigame) | duck-fishing fairground game |
| 17 | torre-di-cassette | Torre di Cassette | P | physics | Drop zoo crates to stack the tallest tower in 30 s | stacking games |
| 18 | cannoni-coriandoli | Cannoni di Coriandoli | S | aim | Aim your confetti cannon at rivals' cannons, 3 hits and you're out | cannon-shooting arenas |
| 19 | scatole-sorpresa | Scatole a Sorpresa | S | luck | Pick a box each round, Blackout is in one, survivors split the pot | box/door luck games |
| 20 | fotofinish | Fotofinish | P | timing | Stop the stopwatch as close to 10.00 s as possible, the display fades out after 3 s | stopwatch games |
| 21 | labirinto-buio | Labirinto Buio | P | race | Small torch radius maze, same maze for everyone | dark maze races |
| 22 | braccio-rotante | Braccio Rotante | S | arena | A rotating bar sweeps the platform faster and faster, jump it | rotating-bar survival |

### 10.2 Uno contro tre (1v3) — 7

| # | id | Titolo | Net | Design |
|---|---|---|---|---|
| 23 | il-macchinista | Il Macchinista | S | The 1 is the ghost-train driver and secretly picks 1 of 4 tracks each round; the 3 pick a track. Caught = out. Train is "in ritardo" (random delay gag) |
| 24 | blackout-ti-trova | Blackout ti Trova | S | The 1 is Blackout with a torch in a dark room; the 3 hide and move. 30 s |
| 25 | tiro-alla-fune | Tiro alla Fune | S | 1 has 3× strength; mash tug-of-war |
| 26 | il-cannoniere | Il Cannoniere | S | 1 drops bombs on a 6×6 grid with a telegraph; 3 dodge |
| 27 | il-buttafuori | Il Buttafuori | S | 1 opens/closes 3 gates; 3 must run through to the exit |
| 28 | soffitto-schiacciante | Soffitto Schiacciante | S | 1 chooses which column of the ceiling to drop; 3 move between columns |
| 29 | ruota-della-sorte | Ruota della Sorte | S | 1 spins and secretly stops a wheel; 3 bet which colour; bluff with a fake tell button |

### 10.3 Due contro due (2v2) — 7

| # | id | Titolo | Net | Design |
|---|---|---|---|---|
| 30 | autoscontro-coppie | Autoscontro a Coppie | S | team bumper cars, knock both enemies out |
| 31 | pallavolo-lunare | Pallavolo Lunare | S | low-gravity volleyball, first to 5 |
| 32 | carretto-in-due | Carretto in Due | S | each teammate controls one wheel of the cart; race through a track |
| 33 | staffetta-lunare | Staffetta Lunare | P | relay race, teammate's split adds to yours |
| 34 | torre-in-coppia | Torre in Coppia | S | teammates alternate drops on a shared tower, the other team shakes it |
| 35 | ping-pong-fantasma | Ping Pong Fantasma | S | 2v2 ping pong where the ball turns invisible for 0.5 s after each hit |
| 36 | coppie-memoria | Coppie della Memoria | S | memory pairs, teams alternate, mismatch passes the turn |

### 10.4 Duelli (duel) — 4

| # | id | Titolo | Net | Design |
|---|---|---|---|---|
| 37 | mezzogiorno-di-fuoco | Mezzogiorno di Fuoco | S | quick draw: fire on "VIA!", false start = loss; best of 3 |
| 38 | morra-lunare | Morra Lunare | S | rock-paper-scissors variant with 4 signs, best of 5, 3 s per pick |
| 39 | braccio-di-ferro | Braccio di Ferro | S | mash arm wrestling with stamina bar |
| 40 | biglie-curling | Biglie | S | 3 marbles each, curling-style closest to the target |

### 10.5 Backlog (designers keep adding; target 100)
Microgame finale (5-second bursts), Specchi deformanti (control inverted), Caffè sul treno (balance an espresso cup while the train brakes), Karaoke Fischio (mic, optional), Foto di Gruppo (camera, optional), Cerca Nonna (find your character in a crowd), Pizza al Volo (catch toppings in order), Il Controllore (1v3: ticket inspector checks the 3 who must hide tickets), Ultimo Treno (race to the station before the doors close), **Il Guardiano** (1v3: the 1 is the night keeper with a torch and a net, the 3 must sneak back into their enclosures), **Ritorno allo Zoo** (race back to your enclosure before sunrise).

---

## 11. Milestones

| M | Name | Exit criteria (all must be true) |
|---|---|---|
| **M0** | Skeleton & contracts | monorepo builds; contracts frozen; `_template` minigame passes conformance; CI green; deploy pipeline puts a "hello room" online |
| **M1** | Vertical slice | Molo Neon board in 3D, 4 humans online by room code, full turn loop, 4 minigames (2 P + 2 S), 2 animated animals, bots, reconnection, 60 fps on a mid-range phone |
| **M2** | Friends alpha | 15 minigames, 8 animals, Treno Fantasma board, couch mode with phones as controllers, minigame free play, PWA |
| **M3** | Meta | accounts (nickname + device token, optional email), ranked friends league, Sfida del Giorno, Evento della Settimana |
| **M4** | v1.0 | 40 minigames, 3 boards, items, Blackout events, LAN mode, audio, polish pass, < 8 MB first load |
| **M5+** | Live | +10 minigames per 6-week season, new board every 2 seasons |

**Parallelism plan:** after M0, run up to **8 worker agents** at once: 1 on board/rules, 1 on art (characters), 4–5 on minigames (one card each), 1 QA. The leads review. The Netcode and Client leads keep their own lanes.

---

## 12. Security & ops (Netcode lead + Architecture lead)
- Never trust a client: server validates every action against the state machine; replay validates every parallel score; rate-limit inputs (max 60/s per client).
- Room codes: 5 letters from an unambiguous alphabet; rooms are private by default.
- No secrets in the client bundle. Environment config via `.env` only on the server; `.env` is never committed.
- Accounts: store only a nickname, a hashed device token and (optionally) an email. No real names required. GDPR-friendly: a "delete my data" endpoint in M3.
- Logs: match seed + input logs kept 7 days for debugging, then deleted.

---

## 13. Definition of "super swag" (the vibe check)

Every PR that touches something visible must pass this checklist in the description:
- [ ] Something **bounces** (squash & stretch) when it lands, and the animals are **always moving** (never a frozen pose on screen).
- [ ] There is a **sound** for every player action (from the shared sfx list).
- [ ] Winning has a **moment** (freeze frame 300 ms + confetti + victory pose).
- [ ] Losing is **funny**, not sad (the loser gets a silly animation).
- [ ] It reads on a **5-inch phone** at arm's length.
- [ ] Zio Biglietto or Blackout has a **line** about it in `i18n` (max 80 chars, Italian, cheeky).

---

## 14. Glossary (IT ↔ EN for agents)

| Italian (UI) | Meaning |
|---|---|
| Gettoni | coins / tokens |
| Luna / Lune | star(s), the win condition |
| Casella blu / rossa | blue / red space |
| Bancarella | shop space |
| Duello | duel |
| Tutti contro tutti | FFA |
| Uno contro tre / Due contro due | 1v3 / 2v2 |
| Ultimo Giro | last 5 turns |
| Divano | couch mode |
| Sfida del Giorno | daily challenge |
| Zio Biglietto | the host |
| Blackout | the antagonist |
| il Guardiano | the zoo night keeper (running gag, never playable) |
| Recinto | zoo enclosure (each animal's ear tag shows its number) |
