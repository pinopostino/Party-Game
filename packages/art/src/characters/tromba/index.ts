/** Tromba — baby elephant. Gentle giant, sentimental. Signature: sprays a fountain of water from the trunk. */
import * as THREE from 'three';
import type { ClipDef } from '../../rig/anim';
import { easing } from '../../rig/anim';
import { blob, cone, taperedTube } from '../../rig/shapes';
import type { CharacterDef } from '../../rig/types';

const TUNING = {
  earFlapSpeedMs: 650,
  earFlapAmount: 0.18,
  earBaseAngle: -0.35,
  trunkSwing: 0.12,
  trunkRaise: -2.5,
  droplets: 10,
  dropletGravity: 6,
} as const;

const signature: ClipDef = {
  durationMs: 1900,
  loop: false,
  sample(t) {
    const k = easing.clamp01(t / 300);
    const out = easing.clamp01((t - 1600) / 300);
    const lean = k * (1 - out);
    const bounce = Math.sin((t / 1900) * Math.PI * 6) * 0.03 * lean;
    return {
      body: { rx: -0.18 * lean, sy: 1 + 0.06 * lean + bounce },
      pawL: { y: 0.28 * lean, x: 0.06 * lean },
      pawR: { y: 0.28 * lean, x: -0.06 * lean },
      footL: {},
      footR: {},
      eyesOpen: t > 300 && t < 1600 ? 0.25 : 1,
      feetFollow: 0,
    };
  },
};

const tromba: CharacterDef = {
  meta: { id: 'tromba', nameKey: 'char.tromba.name', animalKey: 'char.tromba.animal', enclosure: 3 },
  palette: { body: '#8FA3C7', light: '#B9C7E0', accent: '#F2A7C3', extra: '#FFF4DC' },
  proportions: { height: 1.12, width: 1.08 },
  build(ctx) {
    const { palette, part, rig } = ctx;

    // big flappy ears, pivoting at the side of the head
    const ears: Array<{ pivot: THREE.Object3D; side: 1 | -1 }> = [];
    for (const side of [1, -1] as const) {
      const pivot = new THREE.Object3D();
      ctx.socket(side === 1 ? 'head.side.l' : 'head.side.r').add(pivot);
      const ear = part(blob(0.27, 1, 1.15, 0.22), palette.body, pivot);
      ear.position.set(side * 0.22, -0.06, -0.02);
      const inner = part(blob(0.19, 1, 1.1, 0.18, 10), palette.accent, ear, false);
      inner.position.set(side * 0.01, -0.01, 0.035);
      ears.push({ pivot, side });
    }

    // trunk, pivoting just under the eyes
    const trunk = new THREE.Object3D();
    trunk.position.set(0, -0.09, -0.02);
    ctx.socket('face.front').add(trunk);
    part(
      taperedTube(
        [
          [0, 0, 0],
          [0, -0.1, 0.09],
          [0, -0.23, 0.12],
          [0, -0.32, 0.18],
          [0, -0.35, 0.27],
        ],
        0.075,
        0.045,
      ),
      palette.body,
      trunk,
    );
    rig.mouth.visible = false;

    // little tusks
    for (const side of [1, -1] as const) {
      const tusk = part(cone(0.025, 0.1, 6), palette.extra ?? '#FFF4DC', ctx.socket('face.front'));
      tusk.position.set(side * 0.11, -0.16, -0.03);
      tusk.rotation.set(1.9, 0, side * 0.3);
    }

    // thin tail with a tuft
    const tail = new THREE.Object3D();
    ctx.socket('tail').add(tail);
    part(
      taperedTube(
        [
          [0, 0, 0],
          [0, -0.04, -0.08],
          [0, -0.14, -0.12],
        ],
        0.025,
        0.018,
        6,
        5,
      ),
      palette.body,
      tail,
      false,
    );
    const tuft = part(blob(0.035, 1, 1.3, 1, 6), '#5B6785', tail, false);
    tuft.position.set(0, -0.17, -0.12);

    // water droplets for the signature fountain (hidden otherwise)
    const water = new THREE.Group();
    ctx.rig.root.add(water);
    const drops: THREE.Mesh[] = [];
    for (let i = 0; i < TUNING.droplets; i++) {
      const d = new THREE.Mesh(blob(0.035, 1, 1.2, 1, 6), ctx.kit.flat('#3FE0F0'));
      d.visible = false;
      water.add(d);
      drops.push(d);
    }

    const leftEar = ears[0];
    return {
      tagAnchor: leftEar?.pivot,
      tagOffset: [0.32, -0.24, 0.05],
      signature,
      animate({ clip, t, time, wobble }) {
        const flap = Math.sin((time / TUNING.earFlapSpeedMs) * Math.PI * 2) * TUNING.earFlapAmount;
        for (const { pivot, side } of ears) pivot.rotation.y = side * (TUNING.earBaseAngle + flap + wobble * 0.5);

        const sig = clip === 'signature';
        const raise = sig ? easing.clamp01(t / 350) * (1 - easing.clamp01((t - 1550) / 300)) : 0;
        trunk.rotation.x = TUNING.trunkRaise * raise + (1 - raise) * (TUNING.trunkSwing * Math.sin(time / 700) + wobble * 0.35);
        trunk.rotation.z = (1 - raise) * 0.08 * Math.sin(time / 900);
        tail.rotation.z = 0.4 * Math.sin(time / 260) + wobble;

        const spraying = sig && t > 350 && t < 1600;
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (!d) continue;
          d.visible = spraying;
          if (!spraying) continue;
          const tau = (((t - 350) / 1000 + i / drops.length) % 0.55);
          const a = (i / drops.length) * Math.PI * 2;
          d.position.set(
            Math.cos(a) * 0.7 * tau,
            ctx.height + 0.35 + 2.4 * tau - TUNING.dropletGravity * tau * tau,
            0.25 + Math.sin(a) * 0.7 * tau,
          );
        }
      },
    };
  },
};

export default tromba;
