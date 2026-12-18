/**
 * FROZEN CONTRACT (status: DRAFT until M0 closes). Changes only via RFC (AGENTS.md §9.4).
 * Type-only import of three: this file never pulls three into the server bundle.
 */
import type { Group, Object3D } from 'three';

/** Shared procedural animation set every character supports. */
export type AnimClip = 'idle' | 'walk' | 'jump' | 'land' | 'hit' | 'win' | 'lose' | 'sleep' | 'signature';

export const ANIM_CLIPS: readonly AnimClip[] = [
  'idle',
  'walk',
  'jump',
  'land',
  'hit',
  'win',
  'lose',
  'sleep',
  'signature',
];

/** Named attachment points on the bean rig. Hats go on 'head.top'. */
export type SocketName =
  | 'head.top'
  | 'head.side.l'
  | 'head.side.r'
  | 'face.front'
  | 'belly'
  | 'back'
  | 'tail'
  | 'paw.l'
  | 'paw.r';

export interface CharacterSkin {
  characterId: string;
  /** 0..5 colour variant, 0 = default colours */
  variant: number;
  hatId?: string;
}

export interface CharacterMeta {
  /** kebab-case, equals folder name in packages/art/src/characters/ */
  id: string;
  /** i18n key of the display name, e.g. "char.tromba.name" */
  nameKey: string;
  /** i18n key of the animal, e.g. "char.tromba.animal" */
  animalKey: string;
  /** zoo enclosure number printed on the ear tag (unique per character) */
  enclosure: number;
}

export interface CharacterRig {
  /** Add this to the scene. Origin = between the feet, on the ground, facing +Z. */
  readonly root: Group;
  readonly meta: CharacterMeta;
  /** Currently playing clip. Non-looping clips return to 'idle' when they end. */
  readonly current: AnimClip;
  play(clip: AnimClip): void;
  /** Advance animation. Call once per rendered frame. Cosmetic only, never read by sims. */
  update(dtMs: number): void;
  socket(name: SocketName): Object3D;
  /** Frees geometries/materials owned by this rig. */
  dispose(): void;
}
