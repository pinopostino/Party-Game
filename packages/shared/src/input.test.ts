import { describe, expect, it } from 'vitest';
import { decodeInputLog, encodeInputLog, neutralInput, nextFrame } from './input';

describe('input', () => {
  it('derives press edges', () => {
    const f1 = nextFrame(undefined, { x: 0, y: 0, a: true, b: false });
    const f2 = nextFrame(f1, { x: 0, y: 0, a: true, b: false });
    expect(f1.aPressed).toBe(true);
    expect(f2.aPressed).toBe(false);
  });

  it('RLE round-trips', () => {
    const frames = [neutralInput(), neutralInput(), nextFrame(undefined, { x: 100, y: 0, a: true, b: false }), neutralInput()];
    const log = encodeInputLog(frames);
    expect(log.length).toBe(3);
    expect(decodeInputLog(log)).toEqual(frames);
  });
});
