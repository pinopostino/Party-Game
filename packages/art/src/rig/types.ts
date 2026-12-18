import type * as THREE from 'three';
import type { AnimClip, CharacterMeta, SocketName } from '@lunatici/shared/contracts';
import type { MaterialKit } from '../toon';
import type { ClipDef, Pose } from './anim';

/** Colours of one animal. `body` is the main colour (variants shift its hue). */
export interface CharacterPalette {
  body: string;
  /** belly / muzzle / lighter areas */
  light: string;
  /** inner ears, nose, small details */
  accent: string;
  /** optional extra colour (beak, horn, stripes) */
  extra?: string;
}

/** Everything a species builder needs. */
export interface BuildContext {
  kit: MaterialKit;
  palette: CharacterPalette;
  /** Rig dimensions: the bean is `height` tall and `width` wide, bottom at y=0 of `body`. */
  height: number;
  width: number;
  /** Radius of the bean at height y (for placing things on its surface). */
  radiusAt(y: number): number;
  socket(name: SocketName): THREE.Object3D;
  /** Creates a toon mesh with an outline, adds it to `parent`. */
  part(geometry: THREE.BufferGeometry, color: string, parent: THREE.Object3D, outline?: boolean): THREE.Mesh;
  /** The rig's movable parts, if a species needs to tweak them (e.g. bigger feet, hide mouth). */
  rig: RigParts;
}

export interface RigParts {
  root: THREE.Group;
  body: THREE.Group;
  bean: THREE.Mesh;
  face: THREE.Group;
  eyeL: THREE.Group;
  eyeR: THREE.Group;
  mouth: THREE.Mesh;
  pawL: THREE.Mesh;
  pawR: THREE.Mesh;
  footL: THREE.Mesh;
  footR: THREE.Mesh;
}

/** What the rig passes to a species' animate() every frame. */
export interface AnimFrame {
  clip: AnimClip;
  /** ms since the clip started */
  t: number;
  /** ms since the rig was created */
  time: number;
  /** springy secondary-motion value (~ -1..1), driven by vertical body motion. Use it for ears and tails. */
  wobble: number;
  pose: Pose;
}

/** What a species builder returns. */
export interface SpeciesRig {
  /** Where the yellow zoo ear tag hangs. Defaults to socket 'head.side.l'. */
  tagAnchor?: THREE.Object3D;
  /** Position of the tag relative to tagAnchor. */
  tagOffset?: [number, number, number];
  /** Species-specific motion (ears flapping, tail wagging, signature extras). Called after the base pose. */
  animate?(frame: AnimFrame): void;
  /** Replaces the default signature clip. */
  signature?: ClipDef;
}

/** One animal. Lives in packages/art/src/characters/<id>/index.ts as the default export. */
export interface CharacterDef {
  meta: CharacterMeta;
  palette: CharacterPalette;
  /** Optional bean proportions (default height 1.1, width 1.0). Keep within ±15%. */
  proportions?: { height?: number; width?: number };
  build(ctx: BuildContext): SpeciesRig;
}
