/**
 * Seeded, deterministic PRNG (mulberry32). The ONLY source of randomness allowed in sims.
 * Uses 32-bit integer ops only, so it gives the same sequence on every JS engine.
 */
export interface Rng {
  /** Next unsigned 32-bit integer. */
  nextU32(): number;
  /** Integer in [0, maxExclusive). maxExclusive must be a positive integer. */
  int(maxExclusive: number): number;
  /** Integer in [min, max] (both inclusive). */
  range(min: number, max: number): number;
  /** True with probability numerator/denominator (integers). */
  chance(numerator: number, denominator: number): boolean;
  /** One element of a non-empty array. */
  pick<T>(items: readonly T[]): T;
  /** Float in [0, 1). Exact (a u32 divided by 2^32). Fine for bots; sims should prefer int(). */
  float(): number;
  /** A new independent generator derived from this one's seed and a salt. Does not advance this one. */
  fork(salt: number): Rng;
  /** Current internal state, to save/restore inside sim state. */
  readonly state: number;
}

/** Mixes two integers into a 32-bit seed (e.g. hash of match seed + player index). */
export function mixSeed(a: number, b: number): number {
  let h = (a ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = (h + Math.imul(b | 0, 0xc2b2ae35)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** One mulberry32 step: returns [nextState, outputU32]. Pure; useful to keep the RNG inside sim state. */
export function rngStep(state: number): [number, number] {
  const s = (state + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [s, (t ^ (t >>> 14)) >>> 0];
}

export function createRng(seed: number): Rng {
  let s = seed >>> 0;
  const seedAtCreation = s;
  const nextU32 = (): number => {
    const [ns, out] = rngStep(s);
    s = ns;
    return out;
  };
  const int = (maxExclusive: number): number => {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new RangeError(`rng.int: maxExclusive must be a positive integer, got ${maxExclusive}`);
    }
    // Rejection sampling: no modulo bias, still deterministic.
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    let x = nextU32();
    while (x >= limit) x = nextU32();
    return x % maxExclusive;
  };
  return {
    nextU32,
    int,
    range: (min, max) => min + int(max - min + 1),
    chance: (numerator, denominator) => int(denominator) < numerator,
    pick: <T>(items: readonly T[]): T => {
      if (items.length === 0) throw new RangeError('rng.pick: empty array');
      return items[int(items.length)] as T;
    },
    float: () => nextU32() / 0x100000000,
    fork: (salt) => createRng(mixSeed(seedAtCreation, salt)),
    get state() {
      return s;
    },
  };
}
