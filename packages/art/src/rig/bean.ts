/**
 * The shared "bean" rig (AGENTS.md §3.3): one-piece body+head, floating paws and feet, big eyes,
 * the yellow zoo ear tag, named sockets for species parts, procedural animation.
 */
import * as THREE from 'three';
import type { AnimClip, CharacterRig, CharacterSkin, SocketName } from '@lunatici/shared/contracts';
import { COLORS } from '../tokens';
import { MaterialKit, addOutline } from '../toon';
import { CLIPS, DEFAULT_SIGNATURE, type ClipDef, type PartOffset, type Pose } from './anim';
import { blob } from './shapes';
import type { BuildContext, CharacterDef, CharacterPalette, RigParts, SpeciesRig } from './types';

const DEFAULT_HEIGHT = 1.1;
const DEFAULT_WIDTH = 1.0;

/** Hue/lightness shifts for the 6 colour variants (variant 0 = original colours). */
const VARIANT_SHIFTS: ReadonlyArray<[number, number]> = [
  [0, 0],
  [0.08, 0],
  [-0.08, 0],
  [0.16, 0.03],
  [-0.16, 0.03],
  [0.5, 0],
];

const TUNING = {
  pawRest: { x: 0.56, y: 0.42, z: 0.12, r: 0.11 },
  footRest: { x: 0.2, y: 0.05, z: 0.1 },
  eye: { y: 0.62, x: 0.17 },
  mouthY: 0.47,
  blushY: 0.5,
  blinkMinMs: 2800,
  blinkMaxMs: 5200,
  blinkMs: 130,
  spring: { k: 120, damping: 8, gain: 1.5 },
  maxDtMs: 50,
} as const;

/** Radius of the bean at height y (bottom at 0, widest at 45% height, slightly narrower at the top). */
export function beanRadiusAt(y: number, h: number, w: number): number {
  const eq = 0.45 * h;
  const s = y >= eq ? (y - eq) / (0.55 * h) : y / eq - 1;
  const sc = Math.max(-1, Math.min(1, s));
  const c = Math.sqrt(1 - sc * sc);
  return c * (w / 2) * (1 - 0.12 * ((sc + 1) / 2));
}

function beanGeometry(h: number, w: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const s = -1 + (2 * i) / n;
    const y = s < 0 ? 0.45 * h * (1 + s) : 0.45 * h + 0.55 * h * s;
    pts.push(new THREE.Vector2(Math.max(0.0001, beanRadiusAt(y, h, w)), y));
  }
  const g = new THREE.LatheGeometry(pts, 20);
  g.translate(0, -h / 2, 0); // centre it so the outline hull scales evenly
  return g;
}

function shiftedPalette(p: CharacterPalette, variant: number): CharacterPalette {
  const shift = VARIANT_SHIFTS[((variant % 6) + 6) % 6] ?? [0, 0];
  if (shift[0] === 0 && shift[1] === 0) return p;
  const c = new THREE.Color(p.body).offsetHSL(shift[0], 0, shift[1]);
  return { ...p, body: `#${c.getHexString()}` };
}

function darker(hex: string, amount: number): string {
  return `#${new THREE.Color(hex).offsetHSL(0, 0, -amount).getHexString()}`;
}

interface Rest {
  x: number;
  y: number;
  z: number;
}

class BeanRig implements CharacterRig {
  readonly root: THREE.Group;
  readonly meta: CharacterDef['meta'];
  private readonly kit = new MaterialKit();
  private readonly parts: RigParts;
  private readonly sockets = new Map<SocketName, THREE.Object3D>();
  private readonly species: SpeciesRig;
  private readonly tag: THREE.Group;
  private readonly rest: { pawL: Rest; pawR: Rest; footL: Rest; footR: Rest };
  private clip: AnimClip = 'idle';
  private t = 0;
  private time = 0;
  private nextBlink = 2000 + Math.random() * 2000;
  private wobble = 0;
  private wobbleVel = 0;
  private prevY = 0;
  private prevVel = 0;

  constructor(def: CharacterDef, skin: Partial<CharacterSkin>) {
    this.meta = def.meta;
    const h = def.proportions?.height ?? DEFAULT_HEIGHT;
    const w = def.proportions?.width ?? DEFAULT_WIDTH;
    const palette = shiftedPalette(def.palette, skin.variant ?? 0);
    const kit = this.kit;
    const r = (y: number): number => beanRadiusAt(y, h, w);

    const part = (geometry: THREE.BufferGeometry, color: string, parent: THREE.Object3D, outline = true): THREE.Mesh => {
      const m = new THREE.Mesh(geometry, kit.mat(color));
      if (outline) addOutline(m, kit);
      parent.add(m);
      return m;
    };

    const root = new THREE.Group();
    root.name = `character:${def.meta.id}`;
    const body = new THREE.Group();
    body.name = 'body';
    root.add(body);

    const bean = part(beanGeometry(h, w), palette.body, body);
    bean.name = 'bean';
    bean.position.y = h / 2;

    // ---- face ----
    const face = new THREE.Group();
    face.name = 'face';
    body.add(face);
    const makeEye = (side: 1 | -1): THREE.Group => {
      const g = new THREE.Group();
      const y = TUNING.eye.y * h;
      const x = side * TUNING.eye.x * w;
      const z = Math.sqrt(Math.max(0, r(y) ** 2 - x * x)) - 0.02;
      g.position.set(x, y, z);
      g.rotation.y = Math.atan2(x, z);
      const white = new THREE.Mesh(blob(0.1, 1, 1.15, 0.45, 10), kit.flat(COLORS.eyeWhite));
      addOutline(white, kit, 0.12);
      const pupil = new THREE.Mesh(blob(0.056, 1, 1.2, 0.5, 8), kit.flat(COLORS.pupil));
      pupil.position.set(-side * 0.008, -0.005, 0.035);
      const shine = new THREE.Mesh(blob(0.02, 1, 1, 0.5, 6), kit.flat(COLORS.eyeWhite));
      shine.position.set(0.02, 0.03, 0.062);
      g.add(white, pupil, shine);
      face.add(g);
      return g;
    };
    const eyeR = makeEye(-1);
    const eyeL = makeEye(1);

    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 5, 10, Math.PI), kit.flat(COLORS.pupil));
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, TUNING.mouthY * h, r(TUNING.mouthY * h) + 0.004);
    face.add(mouth);

    for (const side of [1, -1] as const) {
      const y = TUNING.blushY * h;
      const x = side * 0.27 * w;
      const z = Math.sqrt(Math.max(0, r(y) ** 2 - x * x)) - 0.01;
      const blush = new THREE.Mesh(blob(0.05, 1.3, 0.7, 0.3, 8), kit.flat(COLORS.blush));
      blush.position.set(x, y, z);
      blush.rotation.y = Math.atan2(x, z);
      face.add(blush);
    }

    // ---- floating paws and feet (children of root, so squash does not deform them) ----
    const R = TUNING.pawRest;
    const pawL = part(blob(R.r, 1, 1, 1, 10), palette.body, root);
    const pawR = part(blob(R.r, 1, 1, 1, 10), palette.body, root);
    const F = TUNING.footRest;
    const footColor = darker(palette.body, 0.08);
    const footL = part(blob(0.13, 1, 0.6, 1.35, 10), footColor, root);
    const footR = part(blob(0.13, 1, 0.6, 1.35, 10), footColor, root);
    pawL.name = 'paw.l';
    pawR.name = 'paw.r';
    footL.name = 'foot.l';
    footR.name = 'foot.r';
    this.rest = {
      pawL: { x: R.x * w, y: R.y * h, z: R.z },
      pawR: { x: -R.x * w, y: R.y * h, z: R.z },
      footL: { x: F.x * w, y: F.y, z: F.z },
      footR: { x: -F.x * w, y: F.y, z: F.z },
    };

    // ---- sockets (on the body, so they squash with it) ----
    const addSocket = (name: SocketName, x: number, y: number, z: number): void => {
      const o = new THREE.Object3D();
      o.name = `socket:${name}`;
      o.position.set(x, y, z);
      body.add(o);
      this.sockets.set(name, o);
    };
    addSocket('head.top', 0, h * 0.98, 0);
    addSocket('head.side.l', r(0.8 * h) * 0.92, 0.8 * h, 0);
    addSocket('head.side.r', -r(0.8 * h) * 0.92, 0.8 * h, 0);
    addSocket('face.front', 0, 0.55 * h, r(0.55 * h));
    addSocket('belly', 0, 0.3 * h, r(0.3 * h));
    addSocket('back', 0, 0.5 * h, -r(0.5 * h));
    addSocket('tail', 0, 0.22 * h, -r(0.22 * h));
    this.sockets.set('paw.l', pawL);
    this.sockets.set('paw.r', pawR);

    this.parts = { root, body, bean, face, eyeL, eyeR, mouth, pawL, pawR, footL, footR };
    this.root = root;

    const ctx: BuildContext = {
      kit,
      palette,
      height: h,
      width: w,
      radiusAt: r,
      socket: (name) => this.socket(name),
      part,
      rig: this.parts,
    };
    this.species = def.build(ctx);

    // ---- zoo ear tag ----
    this.tag = new THREE.Group();
    this.tag.name = 'zoo-tag';
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.018), kit.mat(COLORS.zooTag));
    addOutline(plate, kit, 0.15);
    plate.position.y = -0.06;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.02), kit.flat(COLORS.pupil));
    stripe.position.set(0, -0.075, 0.002);
    this.tag.add(plate, stripe);
    const anchor = this.species.tagAnchor ?? this.socket('head.side.l');
    const off = this.species.tagOffset ?? [0.02, -0.02, 0.06];
    this.tag.position.set(off[0], off[1], off[2]);
    anchor.add(this.tag);

    this.applyPose(this.sample());
  }

  get current(): AnimClip {
    return this.clip;
  }

  play(clip: AnimClip): void {
    this.clip = clip;
    this.t = 0;
  }

  socket(name: SocketName): THREE.Object3D {
    const s = this.sockets.get(name);
    if (!s) throw new Error(`Unknown socket ${name}`);
    return s;
  }

  update(dtMs: number): void {
    const dt = Math.min(Math.max(dtMs, 0), TUNING.maxDtMs);
    this.time += dt;
    this.t += dt;
    const def = this.clipDef(this.clip);
    if (!def.loop && this.t >= def.durationMs) {
      this.clip = 'idle';
      this.t = 0;
    }
    const pose = this.sample();
    this.applyPose(pose);
    this.updateSpring(dt);
    this.updateBlink(pose);
    this.tag.rotation.z = 0.35 * this.wobble;
    this.species.animate?.({ clip: this.clip, t: this.t, time: this.time, wobble: this.wobble, pose });
  }

  dispose(): void {
    const geos = new Set<THREE.BufferGeometry>();
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) geos.add(m.geometry);
    });
    for (const g of geos) g.dispose();
    this.kit.dispose();
    this.root.removeFromParent();
  }

  private clipDef(clip: AnimClip): ClipDef {
    return clip === 'signature' ? (this.species.signature ?? DEFAULT_SIGNATURE) : CLIPS[clip];
  }

  private sample(): Pose {
    const def = this.clipDef(this.clip);
    return def.sample(def.loop ? this.t % def.durationMs : this.t);
  }

  private applyPose(p: Pose): void {
    const { body } = this.parts;
    const b = p.body;
    const sy = b.sy ?? 1;
    const sx = b.sx ?? 1 / Math.sqrt(sy);
    const s = b.s ?? 1;
    body.position.set(b.x ?? 0, b.y ?? 0, b.z ?? 0);
    body.rotation.set(b.rx ?? 0, b.ry ?? 0, b.rz ?? 0);
    body.scale.set(sx * s, sy * s, sx * s);
    const ry = b.ry ?? 0;
    const lift = b.y ?? 0;
    this.placeFloating(this.parts.pawL, this.rest.pawL, p.pawL, sx, sy, ry, lift, b.z ?? 0);
    this.placeFloating(this.parts.pawR, this.rest.pawR, p.pawR, sx, sy, ry, lift, b.z ?? 0);
    const feetLift = lift * p.feetFollow;
    this.placeFloating(this.parts.footL, this.rest.footL, p.footL, 1, 1, ry * p.feetFollow, feetLift, 0);
    this.placeFloating(this.parts.footR, this.rest.footR, p.footR, 1, 1, ry * p.feetFollow, feetLift, 0);
  }

  private placeFloating(
    mesh: THREE.Mesh,
    rest: Rest,
    off: PartOffset,
    sx: number,
    sy: number,
    ry: number,
    lift: number,
    dz: number,
  ): void {
    const x = rest.x * sx + (off.x ?? 0);
    const z = rest.z + (off.z ?? 0) + dz;
    const c = Math.cos(ry);
    const sn = Math.sin(ry);
    mesh.position.set(x * c + z * sn, rest.y * sy + lift + (off.y ?? 0), -x * sn + z * c);
    mesh.rotation.set(off.rx ?? 0, ry + (off.ry ?? 0), off.rz ?? 0);
    mesh.scale.setScalar(off.s ?? 1);
  }

  private updateSpring(dt: number): void {
    if (dt <= 0) return;
    const dts = dt / 1000;
    const y = this.parts.body.position.y + this.parts.body.scale.y;
    const vel = (y - this.prevY) / dts;
    const acc = (vel - this.prevVel) / dts;
    this.prevY = y;
    this.prevVel = vel;
    const S = TUNING.spring;
    const force = -S.k * this.wobble - S.damping * this.wobbleVel - Math.max(-40, Math.min(40, acc)) * S.gain;
    this.wobbleVel += force * dts;
    this.wobble = Math.max(-1, Math.min(1, this.wobble + this.wobbleVel * dts));
  }

  private updateBlink(p: Pose): void {
    let open = p.eyesOpen;
    if (this.time >= this.nextBlink) {
      if (this.time >= this.nextBlink + TUNING.blinkMs) {
        this.nextBlink = this.time + TUNING.blinkMinMs + Math.random() * (TUNING.blinkMaxMs - TUNING.blinkMinMs);
      } else {
        open = Math.min(open, 0.1);
      }
    }
    const sy = Math.max(0.08, open);
    this.parts.eyeL.scale.y = sy;
    this.parts.eyeR.scale.y = sy;
  }
}

/** Builds an animated 3D animal. The only way client code should create characters. */
export function buildCharacter(def: CharacterDef, skin: Partial<CharacterSkin> = {}): CharacterRig {
  return new BeanRig(def, skin);
}
