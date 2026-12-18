/** Molla — kangaroo. Hyperactive, loves jumping. Signature: bounces on the tail and pulls a Gettone out of the pouch. */
import * as THREE from 'three';
import { COLORS } from '../../tokens';
import type { ClipDef } from '../../rig/anim';
import { easing } from '../../rig/anim';
import { blob, coin, taperedTube } from '../../rig/shapes';
import type { CharacterDef } from '../../rig/types';

const TUNING = {
  hops: 3,
  hopMs: 420,
  hopHeight: 0.75,
  earTilt: 0.22,
} as const;

const HOPS_END = TUNING.hops * TUNING.hopMs;

const signature: ClipDef = {
  durationMs: HOPS_END + 900,
  loop: false,
  sample(t) {
    if (t < HOPS_END) {
      const u = (t % TUNING.hopMs) / TUNING.hopMs;
      const arc = Math.sin(Math.PI * u);
      return {
        body: { y: TUNING.hopHeight * arc, sy: 1 + 0.12 * arc - 0.2 * (1 - arc) ** 6, rx: -0.22 },
        pawL: { y: 0.1 * arc },
        pawR: { y: 0.1 * arc },
        footL: { y: 0.04 },
        footR: { y: 0.04 },
        eyesOpen: 1,
        feetFollow: 1,
      };
    }
    const k = easing.clamp01((t - HOPS_END) / 250);
    return {
      body: { sy: easing.landCurve(easing.clamp01((t - HOPS_END) / 300)) },
      pawL: {},
      pawR: { y: 0.42 * easing.easeOutBack(k), x: 0.02 },
      footL: {},
      footR: {},
      eyesOpen: 1,
      feetFollow: 0,
    };
  },
};

const molla: CharacterDef = {
  meta: { id: 'molla', nameKey: 'char.molla.name', animalKey: 'char.molla.animal', enclosure: 11 },
  palette: { body: '#E08A4C', light: '#F6D7B0', accent: '#F2A7C3', extra: '#4A2E22' },
  proportions: { height: 1.2, width: 0.94 },
  build(ctx) {
    const { palette, part, rig, height: h } = ctx;

    // tall ears on top of the head
    const ears: Array<{ pivot: THREE.Object3D; side: 1 | -1 }> = [];
    for (const side of [1, -1] as const) {
      const pivot = new THREE.Object3D();
      pivot.position.set(side * 0.15, -0.06, -0.02);
      ctx.socket('head.top').add(pivot);
      const ear = part(blob(0.1, 0.9, 2.5, 0.5, 10), palette.body, pivot);
      ear.position.y = 0.2;
      const inner = part(blob(0.06, 0.8, 2.2, 0.3, 8), palette.accent, ear, false);
      inner.position.z = 0.03;
      ears.push({ pivot, side });
    }

    // muzzle + nose; the smile moves onto the muzzle
    const muzzle = part(blob(0.12, 1.25, 0.8, 0.9, 10), palette.light, ctx.socket('face.front'));
    muzzle.position.set(0, -0.07, 0.01);
    const nose = part(blob(0.035, 1.3, 0.9, 0.8, 6), palette.extra ?? '#4A2E22', muzzle, false);
    nose.position.set(0, 0.04, 0.1);
    const faceY = 0.55 * h;
    rig.mouth.position.set(0, faceY - 0.12, ctx.radiusAt(faceY) + 0.075);

    // belly patch + pouch
    const belly = part(blob(0.28, 1, 1.15, 0.3, 10), palette.light, ctx.socket('belly'), false);
    belly.position.set(0, 0.02, -0.05);
    const pouch = part(blob(0.19, 1.1, 0.62, 0.42, 10), '#EBC598', ctx.socket('belly'));
    pouch.position.set(0, -0.06, 0.0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.01, 4, 10, Math.PI * 0.8), ctx.kit.flat('#B5774A'));
    rim.rotation.z = Math.PI * 1.1;
    rim.position.set(0, 0.07, 0.065);
    pouch.add(rim);

    // thick tail touching the ground
    const tail = new THREE.Object3D();
    ctx.socket('tail').add(tail);
    part(
      taperedTube(
        [
          [0, 0, 0],
          [0, -0.08, -0.18],
          [0, -0.17, -0.38],
          [0, -0.2, -0.55],
        ],
        0.13,
        0.04,
      ),
      palette.body,
      tail,
    );

    // long kangaroo feet
    for (const foot of [rig.footL, rig.footR]) {
      foot.geometry.scale(0.9, 1, 1.7);
      foot.geometry.translate(0, 0, 0.06);
    }

    // the Gettone for the signature move
    const gettone = new THREE.Mesh(coin(0.09, 0.025), ctx.kit.mat(COLORS.gettone));
    gettone.visible = false;
    rig.pawR.add(gettone);

    const leftEar = ears[0];
    return {
      tagAnchor: leftEar?.pivot,
      tagOffset: [0.06, 0.1, 0.04],
      signature,
      animate({ clip, t, time, wobble }) {
        for (const { pivot, side } of ears) {
          pivot.rotation.z = -side * (TUNING.earTilt + 0.05 * Math.sin(time / 500 + side)) - side * wobble * 0.5;
          pivot.rotation.x = -wobble * 0.4;
        }
        tail.rotation.x = 0.15 * wobble;
        tail.rotation.y = 0.12 * Math.sin(time / 800);

        const showCoin = clip === 'signature' && t > HOPS_END;
        gettone.visible = showCoin;
        if (showCoin) {
          const k = easing.clamp01((t - HOPS_END) / 250);
          gettone.position.set(0, 0.12 * k, 0.02);
          gettone.rotation.y = (t / 1000) * Math.PI * 4;
          gettone.scale.setScalar(easing.easeOutBack(k));
        }
      },
    };
  },
};

export default molla;
