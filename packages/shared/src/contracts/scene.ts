/**
 * FROZEN CONTRACT (status: DRAFT until M0 closes). Changes only via RFC (AGENTS.md §9.4).
 * What a minigame view (scene.ts) may use. The host (apps/client) owns renderer, loop and input.
 */
import type { PerspectiveCamera, Scene } from 'three';
import type { InputFrame } from '../input';
import type { CharacterRig } from './character';

export type QualityPreset = 'basso' | 'medio' | 'alto';

export interface Ghost {
  playerIndex: number;
  /** 0..65536 as reported by ParallelSim.progress */
  progress: number;
  /** optional cosmetic position in sim units (fixed-point) */
  x?: number;
  y?: number;
}

export interface SceneApi<S = unknown> {
  /** Input of the local player for the current tick. */
  getInput(): InputFrame;
  /** Latest sim state (read-only: never mutate it). */
  getState(): Readonly<S>;
  /** Play a sound from the shared sfx list. */
  sfx(id: string): void;
  /** Scene owned by the host: add your objects here, remove them in dispose(). */
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** The animated 3D animal of a player. Already created by the host. */
  character(playerIndex: number): CharacterRig;
  /** Other players' progress (parallel minigames). */
  ghosts(): readonly Ghost[];
  readonly quality: QualityPreset;
  /** Translated string for an i18n key. */
  t(key: string, vars?: Record<string, string | number>): string;
}

export interface MinigameView {
  /** Called every rendered frame after the sim has stepped. */
  update(dtMs: number): void;
  dispose(): void;
}
