import { describe, expect, it } from 'vitest';
import * as F from './fixed';

const close = (fixedValue: number, expected: number, tol = 0.002) =>
  expect(Math.abs(F.toFloat(fixedValue) - expected)).toBeLessThan(tol);

describe('fixed', () => {
  it('mul/div basics', () => {
    expect(F.mul(F.fromInt(3), F.fromInt(4))).toBe(F.fromInt(12));
    expect(F.mul(F.fromFloat(-1.5), F.fromInt(2))).toBe(F.fromInt(-3));
    expect(F.div(F.fromInt(1), F.fromInt(4))).toBe(F.ONE / 4);
    expect(F.mul(F.fromInt(30000), F.fromInt(2))).toBe(F.fromInt(60000) | 0);
  });

  it('isqrt / sqrt', () => {
    expect(F.isqrt(0)).toBe(0);
    expect(F.isqrt(15)).toBe(3);
    expect(F.isqrt(16)).toBe(4);
    expect(F.sqrt(F.fromInt(9))).toBe(F.fromInt(3));
  });

  it('sin/cos match Math within 0.002', () => {
    for (let d = -720; d <= 720; d += 7) {
      const a = F.deg(d);
      close(F.sin(a), Math.sin((d * Math.PI) / 180));
      close(F.cos(a), Math.cos((d * Math.PI) / 180));
    }
  });

  it('atan2 matches Math within 0.1 degrees', () => {
    for (let i = 0; i < 360; i += 5) {
      const r = (i * Math.PI) / 180;
      const y = F.fromFloat(Math.sin(r) * 3);
      const x = F.fromFloat(Math.cos(r) * 3);
      const got = (F.atan2(y, x) / F.FULL_TURN) * 360;
      const diff = Math.abs(((got - i + 540) % 360) - 180);
      expect(diff).toBeLessThan(0.1);
    }
  });

  it('only produces int32 values', () => {
    const vals = [F.mul(123456, -98765), F.div(-5, 3), F.sin(12345), F.atan2(-7, 3)];
    for (const v of vals) expect(v).toBe(v | 0);
  });
});
