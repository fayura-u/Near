import assert from "node:assert/strict";
import test from "node:test";
import { Ripples } from "../src/lib/ripples.ts";

test("a tap propagates outwards, settles and stops uploading frames", () => {
  const field = new Ripples(1);
  const outside = 2 * (60 * field.width + 72);
  assert.equal(field.advance(20), false);
  field.touch(0.5, 0.5, 1.45, 6);
  assert.equal(field.advance(16), true);
  assert.equal(field.pixels[outside], 128);
  for (let frame = 0; frame < 14; frame++) field.advance(16);
  assert.notEqual(field.pixels[outside], 128);
  for (let frame = 0; frame < 150; frame++) field.advance(16);
  assert(field.pixels.every((n) => n === 128));
  assert.equal(field.advance(16), false);
});

test("wave propagation over equal time is independent of display frame rate", () => {
  const fast = new Ripples(0.48);
  const slow = new Ripples(0.48);
  for (const field of [slow, fast]) field.touch(0.33, 0.75, 1, 5);
  for (let i = 0; i < 32; i++) fast.advance(8);
  for (let i = 0; i < 8; i++) slow.advance(32);
  assert.deepEqual(fast.pixels, slow.pixels);
});
