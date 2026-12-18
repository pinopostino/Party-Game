/**
 * FROZEN CONTRACT (status: DRAFT until M0 closes). Changes only via RFC (AGENTS.md §9.4).
 */
import type { InputFrame } from '../input';

export type MinigameFormat = 'ffa' | '1v3' | '2v2' | 'duel';
export type NetModel = 'parallel' | 'shared';
export type Archetype =
  | 'mash'
  | 'reflex'
  | 'timing'
  | 'arena'
  | 'race'
  | 'collect'
  | 'aim'
  | 'memory'
  | 'observe'
  | 'luck'
  | 'asymmetric'
  | 'coop'
  | 'physics';

export interface MinigameMeta {
  /** kebab-case, equals folder name */
  id: string;
  /** i18n key, e.g. "mg.martello-matto.title" */
  titleKey: string;
  format: MinigameFormat;
  netModel: NetModel;
  archetype: Archetype;
  /** hard cap, 15_000–60_000 */
  durationMs: number;
  controls: { stick: boolean; a: boolean; b: boolean; pointer: boolean };
  /** exactly 3 lines */
  tutorialKeys: [string, string, string];
  /** pays what you collect instead of +10 */
  coinMinigame: boolean;
  /** free text for designers, never shown in game */
  inspiredBy?: string;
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
  /** pure, no mutation of input */
  step(state: S, input: InputFrame): S;
  isDone(state: S): boolean;
  /** higher is better, integer */
  score(state: S): number;
  /** 0..65536, for ghosts/UI */
  progress(state: S): number;
}

/** netModel = 'shared': one instance for the whole room */
export interface SharedSim<S> {
  init(ctx: SimContext): S;
  /** inputs[playerIndex] */
  step(state: S, inputs: InputFrame[]): S;
  isDone(state: S): boolean;
  /** placement groups, best first: [[2],[0,3],[1]] means p2 first, p0+p3 tied */
  ranking(state: S): number[][];
}

export type BotDifficulty = 0 | 1 | 2;

export interface MinigameModule<S = unknown> {
  meta: MinigameMeta;
  sim: ParallelSim<S> | SharedSim<S>;
  bot: (state: S, playerIndex: number, difficulty: BotDifficulty, rng: () => number) => InputFrame;
}
