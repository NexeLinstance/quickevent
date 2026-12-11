import test from 'node:test';
import assert from 'node:assert/strict';
import animate from '../../../src/commands/animate/animate.js';
import { createContext } from '../../../src/core/context.js';

test('animate applies keyframes and normalized timing to each selected element', async () => {
  const calls = [];
  const elements = [1, 2].map(id => ({ id, animate: (...args) => { calls.push({ id, args }); return { finished: Promise.resolve() }; } }));
  const ctx = createContext(); ctx.dom.query = () => elements;
  await animate.run(ctx, ['.cards', { opacity: 1 }, 12, 250, 'ease-in-out']);
  assert.equal(calls.length, 2);
  for (const call of calls) {
    assert.deepEqual(call.args[0], [{}, { opacity: 1 }]);
    assert.deepEqual(call.args[1], { delay: 12, duration: 250, easing: 'ease-in-out', fill: 'forwards' });
  }
});

test('animate tolerates cancelled animations and empty selections', async () => {
  const el = { animate: () => ({ finished: Promise.reject(new Error('cancelled')) }) };
  const ctx = createContext(); ctx.dom.query = () => [el];
  await animate.run(ctx, ['#target', { opacity: 0 }]);
  ctx.dom.query = () => [];
  await animate.run(ctx, ['#missing', { opacity: 0 }]);
});

test('animate skips invalid keyframe input', async () => {
  const el = { animate() { assert.fail('must not animate without a CSS object'); } };
  const ctx = createContext(); ctx.dom.query = () => [el];
  await animate.run(ctx, ['#target', null]);
});
