/**
 * 16.16 fixed-point math for deterministic sims. Values are plain JS numbers holding int32 integers.
 * Rules: never store floats in sim state, use these helpers for every multiply/divide/trig/sqrt.
 *
 * Angles use "binary angle units": FULL_TURN (65536) = 360 degrees.
 * Lookup tables are generated at load time using only +, -, *, / (IEEE-exact, correctly rounded),
 * so they are identical on every engine. Math.sin/cos/atan2/pow are never used.
 */

export const FRACTION_BITS = 16;
export const ONE = 1 << FRACTION_BITS; // 65536
export const HALF = ONE >> 1;
export const FULL_TURN = 65536;
export const HALF_TURN = FULL_TURN >> 1;
export const QUARTER_TURN = FULL_TURN >> 2;

/** Integer -> fixed. */
export const fromInt = (n: number): number => (n * ONE) | 0;
/** Fixed -> integer, rounding toward -infinity. */
export const toInt = (f: number): number => f >> FRACTION_BITS;
/** Fixed -> float. Only for rendering, never inside a sim. */
export const toFloat = (f: number): number => f / ONE;
/** Float -> fixed. Only for constants and rendering, never on sim state at runtime. */
export const fromFloat = (x: number): number => Math.round(x * ONE) | 0;

/** a * b in fixed point, exact (no 2^53 overflow), floored. */
export function mul(a: number, b: number): number {
  const aHi = a >> 16; // signed high part
  const aLo = a & 0xffff; // unsigned low part
  return (aHi * b + Math.floor((aLo * b) / ONE)) | 0;
}

/** a / b in fixed point, truncated toward zero. Throws on division by zero. */
export function div(a: number, b: number): number {
  if (b === 0) throw new RangeError('fixed.div: division by zero');
  return Math.trunc((a * ONE) / b) | 0;
}

export const abs = (a: number): number => (a < 0 ? -a : a) | 0;
export const min = (a: number, b: number): number => (a < b ? a : b);
export const max = (a: number, b: number): number => (a > b ? a : b);
export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
/** Linear interpolation, t in [0, ONE]. */
export const lerp = (a: number, b: number, t: number): number => (a + mul(b - a, t)) | 0;

/** Integer square root of a non-negative integer (floor). */
export function isqrt(n: number): number {
  if (n < 0) throw new RangeError('fixed.isqrt: negative input');
  if (n < 2) return n;
  let x = n;
  let y = Math.floor((x + 1) / 2);
  while (y < x) {
    x = y;
    y = Math.floor((x + Math.floor(n / x)) / 2);
  }
  return x;
}

/** Square root of a fixed-point value (fixed result). */
export const sqrt = (a: number): number => isqrt(a * ONE);

/** Length of a fixed-point 2D vector. */
export const length = (x: number, y: number): number => isqrt(x * x + y * y);

// ---- trig tables ------------------------------------------------------------

const SIN_BITS = 12;
const SIN_SIZE = 1 << SIN_BITS; // 4096 entries over a full turn
const SIN_SHIFT = 16 - SIN_BITS;
const PI = 3.141592653589793;

/** Taylor series with basic ops only (deterministic). Accurate for |x| <= pi/2. */
function taylorSin(x: number): number {
  const x2 = x * x;
  let term = x;
  let sum = x;
  for (let k = 1; k <= 12; k++) {
    term = (-term * x2) / ((2 * k) * (2 * k + 1));
    sum += term;
  }
  return sum;
}

const SIN_TABLE: Int32Array = (() => {
  const t = new Int32Array(SIN_SIZE);
  const quarter = SIN_SIZE / 4;
  for (let i = 0; i <= quarter; i++) {
    const v = Math.round(taylorSin((i / SIN_SIZE) * 2 * PI) * ONE);
    t[i] = v;
    if (i < quarter) t[SIN_SIZE / 2 - i] = v;
  }
  for (let i = 1; i < SIN_SIZE / 2; i++) t[SIN_SIZE / 2 + i] = -(t[i] as number);
  t[0] = 0;
  t[SIN_SIZE / 2] = 0;
  return t;
})();

/** sin of a binary angle, fixed-point result in [-ONE, ONE]. Linear interpolation between table entries. */
export function sin(angle: number): number {
  const a = angle & 0xffff;
  const i = a >> SIN_SHIFT;
  const frac = a & ((1 << SIN_SHIFT) - 1);
  const v0 = SIN_TABLE[i] as number;
  const v1 = SIN_TABLE[(i + 1) & (SIN_SIZE - 1)] as number;
  return (v0 + Math.floor(((v1 - v0) * frac) / (1 << SIN_SHIFT))) | 0;
}

export const cos = (angle: number): number => sin(angle + QUARTER_TURN);

/** Integer arctan series for |x| <= 0.42 (after argument halving), basic ops only. */
function taylorAtan(x: number): number {
  const x2 = x * x;
  let term = x;
  let sum = x;
  for (let k = 1; k <= 20; k++) {
    term = -term * x2;
    sum += term / (2 * k + 1);
  }
  return sum;
}

const ATAN_SIZE = 1024;
/** ATAN_TABLE[i] = atan(i / ATAN_SIZE) in binary angle units, for ratio in [0, 1]. */
const ATAN_TABLE: Int32Array = (() => {
  const t = new Int32Array(ATAN_SIZE + 1);
  for (let i = 0; i <= ATAN_SIZE; i++) {
    const r = i / ATAN_SIZE;
    // atan(r) = 2 * atan(r / (1 + sqrt(1 + r^2))); Math.sqrt is IEEE correctly rounded.
    const half = r / (1 + Math.sqrt(1 + r * r));
    t[i] = Math.round(((2 * taylorAtan(half)) / (2 * PI)) * FULL_TURN);
  }
  return t;
})();

/** atan2(y, x) for fixed (or integer) inputs, result as a binary angle in [0, FULL_TURN). */
export function atan2(y: number, x: number): number {
  if (x === 0 && y === 0) return 0;
  const ax = abs(x);
  const ay = abs(y);
  let a: number;
  if (ay <= ax) {
    a = ATAN_TABLE[Math.floor((ay * ATAN_SIZE) / ax)] as number;
  } else {
    a = QUARTER_TURN - (ATAN_TABLE[Math.floor((ax * ATAN_SIZE) / ay)] as number);
  }
  if (x < 0) a = HALF_TURN - a;
  if (y < 0) a = -a;
  return a & 0xffff;
}

/** Degrees (integer or float constant) -> binary angle. For constants only. */
export const deg = (d: number): number => Math.round((d / 360) * FULL_TURN) & 0xffff;
