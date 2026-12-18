import { ONE } from './fixed';

/**
 * Abstract input for one tick. Minigames NEVER read keyboard/touch/gamepad directly.
 * stick.x / stick.y are fixed-point in [-ONE, ONE] (right / up positive).
 */
export interface InputFrame {
  stick: { x: number; y: number };
  /** Primary button: tap / Space / J / gamepad A. */
  a: boolean;
  /** Secondary button: K / gamepad B. */
  b: boolean;
  /** Edge: a became true this tick. */
  aPressed: boolean;
  /** Edge: b became true this tick. */
  bPressed: boolean;
  /** Only if meta.controls.pointer === true. Sim coordinates (fixed-point). */
  pointer?: { x: number; y: number; down: boolean };
}

export const STICK_MAX = ONE;

export const NEUTRAL_INPUT: Readonly<InputFrame> = Object.freeze({
  stick: Object.freeze({ x: 0, y: 0 }),
  a: false,
  b: false,
  aPressed: false,
  bPressed: false,
});

export function neutralInput(): InputFrame {
  return { stick: { x: 0, y: 0 }, a: false, b: false, aPressed: false, bPressed: false };
}

/** Builds a frame from held buttons, deriving the edge flags from the previous frame. */
export function nextFrame(
  prev: InputFrame | undefined,
  held: { x: number; y: number; a: boolean; b: boolean; pointer?: InputFrame['pointer'] },
): InputFrame {
  const frame: InputFrame = {
    stick: { x: clampStick(held.x), y: clampStick(held.y) },
    a: held.a,
    b: held.b,
    aPressed: held.a && !(prev?.a ?? false),
    bPressed: held.b && !(prev?.b ?? false),
  };
  if (held.pointer) frame.pointer = { ...held.pointer };
  return frame;
}

function clampStick(v: number): number {
  const i = Math.trunc(v);
  return i < -STICK_MAX ? -STICK_MAX : i > STICK_MAX ? STICK_MAX : i;
}

// ---- input logs (parallel netModel) ------------------------------------------

/** Run-length encoded input log: [count, frame][]. Frames are compared by value. */
export type InputLog = Array<[number, InputFrame]>;

function sameFrame(a: InputFrame, b: InputFrame): boolean {
  return (
    a.stick.x === b.stick.x &&
    a.stick.y === b.stick.y &&
    a.a === b.a &&
    a.b === b.b &&
    a.aPressed === b.aPressed &&
    a.bPressed === b.bPressed &&
    a.pointer?.x === b.pointer?.x &&
    a.pointer?.y === b.pointer?.y &&
    a.pointer?.down === b.pointer?.down
  );
}

export function encodeInputLog(frames: readonly InputFrame[]): InputLog {
  const log: InputLog = [];
  for (const f of frames) {
    const last = log[log.length - 1];
    if (last && sameFrame(last[1], f)) last[0] += 1;
    else log.push([1, f]);
  }
  return log;
}

export function decodeInputLog(log: InputLog): InputFrame[] {
  const out: InputFrame[] = [];
  for (const [count, frame] of log) {
    for (let i = 0; i < count; i++) out.push(frame);
  }
  return out;
}
