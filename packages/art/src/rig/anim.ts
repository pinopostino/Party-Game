/**
 * Procedural animation clips (AGENTS.md §3.4). Each clip is a pure function of time -> pose offsets.
 * Cosmetic only: sims never read anything from here, so floats and Math.sin are fine.
 */
import type { AnimClip } from '@lunatici/shared/contracts';

export interface PartOffset {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  /** uniform scale multiplier on top of sx/sy/sz */
  s?: number;
}

export interface BodyOffset extends PartOffset {
  /** squash & stretch: sy < 1 squashes. sx/sz are derived to preserve volume unless given. */
  sy?: number;
  sx?: number;
}

export interface Pose {
  body: BodyOffset;
  pawL: PartOffset;
  pawR: PartOffset;
  footL: PartOffset;
  footR: PartOffset;
  /** 0 = closed, 1 = open */
  eyesOpen: number;
  /** 0..1: how much the feet follow the body's vertical offset (1 when airborne). */
  feetFollow: number;
}

export interface ClipDef {
  durationMs: number;
  loop: boolean;
  sample(tMs: number): Pose;
}

const TAU = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutBack = (t: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function basePose(): Pose {
  return { body: {}, pawL: {}, pawR: {}, footL: {}, footR: {}, eyesOpen: 1, feetFollow: 0 };
}

/** Squash/stretch landing curve: 0 -> squash -> overshoot -> rest, over `t` in [0,1]. */
function landCurve(t: number): number {
  if (t < 0.25) return 1 - 0.3 * (t / 0.25);
  if (t < 0.6) return 0.7 + 0.38 * ((t - 0.25) / 0.35);
  return 1.08 - 0.08 * ((t - 0.6) / 0.4);
}

export const CLIPS: Record<Exclude<AnimClip, 'signature'>, ClipDef> = {
  idle: {
    durationMs: 1200,
    loop: true,
    sample(t) {
      const p = basePose();
      const ph = (t / 1200) * TAU;
      p.body.sy = 1 + 0.035 * Math.sin(ph);
      p.body.rz = 0.03 * Math.sin(ph / 2);
      p.pawL.y = 0.035 * Math.sin(ph + 0.6);
      p.pawR.y = 0.035 * Math.sin(ph + 0.9);
      return p;
    },
  },

  walk: {
    durationMs: 520,
    loop: true,
    sample(t) {
      const p = basePose();
      const u = (t % 520) / 520;
      const arc = Math.sin(Math.PI * u);
      const contact = (1 - arc) ** 4;
      p.body.y = 0.16 * arc;
      p.body.sy = 1 + 0.08 * arc - 0.12 * contact;
      p.body.rx = 0.12;
      p.body.rz = 0.06 * Math.sin(TAU * u);
      p.pawL.z = 0.1 * Math.sin(TAU * u);
      p.pawR.z = -0.1 * Math.sin(TAU * u);
      p.footL.y = 0.05 * Math.max(0, Math.sin(TAU * u));
      p.footR.y = 0.05 * Math.max(0, -Math.sin(TAU * u));
      p.feetFollow = 1;
      return p;
    },
  },

  jump: {
    durationMs: 760,
    loop: false,
    sample(t) {
      const p = basePose();
      if (t < 160) {
        const k = t / 160;
        p.body.sy = 1 - 0.22 * k;
        p.pawL.y = -0.08 * k;
        p.pawR.y = -0.08 * k;
      } else if (t < 580) {
        const k = (t - 160) / 420;
        p.body.y = 0.95 * Math.sin(Math.PI * k);
        p.body.sy = 1 + 0.18 * (1 - k) - 0.05 * k;
        p.pawL.y = 0.22 * Math.sin(Math.PI * k);
        p.pawR.y = 0.22 * Math.sin(Math.PI * k);
        p.body.rx = -0.25 * Math.sin(Math.PI * k);
        p.feetFollow = 1;
      } else {
        p.body.sy = landCurve((t - 580) / 180);
      }
      return p;
    },
  },

  land: {
    durationMs: 320,
    loop: false,
    sample(t) {
      const p = basePose();
      p.body.sy = landCurve(t / 320);
      return p;
    },
  },

  hit: {
    durationMs: 560,
    loop: false,
    sample(t) {
      const p = basePose();
      const k = t / 560;
      const decay = (1 - k) ** 2;
      p.body.rz = 0.35 * decay * Math.sin(k * 28);
      p.body.sy = 1 - 0.18 * decay;
      p.body.z = -0.15 * decay;
      p.pawL.y = 0.25 * decay;
      p.pawR.y = 0.25 * decay;
      p.eyesOpen = k < 0.7 ? 0.15 : 1;
      return p;
    },
  },

  win: {
    durationMs: 900,
    loop: true,
    sample(t) {
      const p = basePose();
      const u = (t % 900) / 900;
      const arc = Math.sin(Math.PI * u);
      p.body.y = 0.45 * arc;
      p.body.sy = 1 + 0.1 * arc - 0.15 * (1 - arc) ** 6;
      p.body.ry = 0.25 * Math.sin(TAU * u);
      p.pawL.y = 0.35 + 0.1 * Math.sin(TAU * u * 2);
      p.pawR.y = 0.35 + 0.1 * Math.sin(TAU * u * 2 + Math.PI);
      p.pawL.x = -0.08;
      p.pawR.x = 0.08;
      p.feetFollow = 1;
      return p;
    },
  },

  lose: {
    durationMs: 1800,
    loop: true,
    sample(t) {
      const p = basePose();
      const ph = (t / 1800) * TAU;
      p.body.sy = 0.86 + 0.02 * Math.sin(ph);
      p.body.rx = 0.28;
      p.body.rz = 0.08 * Math.sin(ph);
      p.pawL.y = -0.15;
      p.pawR.y = -0.15;
      p.pawL.z = 0.12;
      p.pawR.z = 0.12;
      p.eyesOpen = 0.45;
      return p;
    },
  },

  sleep: {
    durationMs: 2600,
    loop: true,
    sample(t) {
      const p = basePose();
      const ph = (t / 2600) * TAU;
      p.body.sy = 0.94 + 0.05 * Math.sin(ph);
      p.body.rz = 0.16;
      p.body.rx = 0.12;
      p.pawL.y = -0.1;
      p.pawR.y = -0.1;
      p.eyesOpen = 0;
      return p;
    },
  },
};

/** Default signature move (species may override): hop + full spin + paws up. */
export const DEFAULT_SIGNATURE: ClipDef = {
  durationMs: 1400,
  loop: false,
  sample(t) {
    const p = basePose();
    const k = clamp01(t / 1400);
    const spinK = clamp01((t - 150) / 900);
    p.body.ry = TAU * easeInOut(spinK);
    p.body.y = 0.5 * Math.sin(Math.PI * spinK);
    p.body.sy = t < 150 ? 1 - 0.2 * (t / 150) : t > 1050 ? landCurve(clamp01((t - 1050) / 350)) : 1.08;
    p.pawL.y = 0.3 * Math.sin(Math.PI * k);
    p.pawR.y = 0.3 * Math.sin(Math.PI * k);
    p.feetFollow = 1;
    return p;
  },
};

export const easing = { easeOutBack, easeInOut, clamp01, landCurve };
