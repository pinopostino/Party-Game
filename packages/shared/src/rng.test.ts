import { describe, expect, it } from 'vitest';
import { createRng, mixSeed, rngStep } from './rng';

describe('rng', () => {
  it('is deterministic for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 1000; i++) expect(a.nextU32()).toBe(b.nextU32());
  });

  it('matches the known mulberry32 sequence (cross-engine anchor)', () => {
    const r = createRng(1);
    expect([r.nextU32(), r.nextU32(), r.nextU32()]).toEqual([2693262067, 11749833, 2265367787]);
  });

  it('int() stays in range and covers it', () => {
    const r = createRng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = r.int(10);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(10);
      seen.add(v);
    }
    expect(seen.size).toBe(10);
  });

  it('fork does not advance the parent and is stable', () => {
    const r = createRng(99);
    const before = r.state;
    const f1 = r.fork(3).nextU32();
    expect(r.state).toBe(before);
    expect(createRng(99).fork(3).nextU32()).toBe(f1);
  });

  it('rngStep is pure', () => {
    expect(rngStep(5)).toEqual(rngStep(5));
    expect(mixSeed(1, 2)).toBe(mixSeed(1, 2));
    expect(mixSeed(1, 2)).not.toBe(mixSeed(2, 1));
  });
});
