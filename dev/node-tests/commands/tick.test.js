import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTime, formatMs, getTickValue, tickStates } from '../../../src/commands/tick/timer.js';
import setTick from '../../../src/commands/tick/setTick.js';
import pauseTick from '../../../src/commands/tick/pauseTick.js';
import playTick from '../../../src/commands/tick/playTick.js';
import resetTick from '../../../src/commands/tick/resetTick.js';
import { createContext } from '../../../src/core/context.js';

function environment(fn) {
  const had = Object.hasOwn(globalThis, 'CustomEvent'); const previous = globalThis.CustomEvent;
  globalThis.CustomEvent = class CustomEvent { constructor(type, options) { this.type = type; this.bubbles = options?.bubbles; } };
  try { return fn(); } finally { had ? globalThis.CustomEvent = previous : delete globalThis.CustomEvent; }
}

test('parseTime and formatMs convert colon fields across time units', () => {
  assert.equal(parseTime('5'), 5000); assert.equal(parseTime('01:02'), 62000); assert.equal(parseTime('1:02:03'), 3723000);
  assert.deepEqual(formatMs(3723004), { y: 0, M: 0, w: 0, d: 0, h: 1, m: 2, s: 3, ms: 4 });
  assert.throws(() => parseTime('1:x'), /Invalid time format/); assert.throws(() => parseTime('1:2:3:4:5:6:7:8'), /Too many parts/);
});

test('getTickValue reports elapsed/remaining values and formats clock text', () => {
  assert.equal(getTickValue({ paused: true, startedAt: null, currentMs: 3661000, direction: '++', duration: 5000000 }).toString(), '01:01:01');
  assert.equal(getTickValue({ paused: true, startedAt: null, currentMs: 2500, direction: '--', duration: 5000 }).total, 2);
});

test('setTick initializes, playTick advances, pauseTick pauses and resetTick resets', () => environment(() => {
  const events = []; const el = { dispatchEvent: event => events.push(event.type) };
  const ctx = createContext(); ctx.dom.query = value => value === el ? [el] : [value];
  setTick.run(ctx, [el, 5, '++']); assert.equal(tickStates.get(el).duration, 5000); assert.equal(tickStates.get(el).paused, true);
  playTick.run(ctx, [el]); assert.equal(tickStates.get(el).paused, false); assert.ok(events.includes('tick'));
  pauseTick.run(ctx, [el]); assert.equal(tickStates.get(el).paused, true); assert.equal(tickStates.get(el).interval, null);
  resetTick.run(ctx, [el]); assert.equal(tickStates.get(el).currentMs, 0); assert.equal(tickStates.get(el).paused, true);
  assert.throws(() => setTick.run(ctx, [el, 1, 'bad']), /mode must be/);
  assert.throws(() => pauseTick.run(ctx, [{ noTimer: true }]), /no timer set/);
}));

test('playTick can initialize either direction from time input and rejects invalid states', () => environment(() => {
  const events = []; const el = { dispatchEvent: event => events.push(event.type) };
  const ctx = createContext(); ctx.dom.query = selector => selector === '.timer' ? [el] : [];
  assert.doesNotThrow(() => playTick.run(ctx, ['.missing']));
  assert.throws(() => playTick.run(ctx, ['.timer']), /no timer set/);
  assert.throws(() => playTick.run(ctx, ['.timer', 2, 'sideways']), /mode must be/);
  playTick.run(ctx, ['.timer', '00:03', '--']);
  const state = tickStates.get(el);
  assert.equal(state.duration, 3000); assert.equal(state.direction, '--'); assert.equal(state.paused, false);
  assert.ok(events.includes('tick'));
  pauseTick.run(ctx, ['.timer']);
  assert.equal(state.paused, true); assert.equal(state.interval, null);
}));

test('resetTick can restart an initialized timer and stops safely on an empty match', () => environment(() => {
  const events = []; const el = { dispatchEvent: event => events.push(event.type) };
  const orphan = { dispatchEvent() {} }; const ctx = createContext(); ctx.dom.query = selector => selector === '#timer' ? [el] : selector === '#orphan' ? [orphan] : [];
  setTick.run(ctx, ['#timer', 5, '--']);
  resetTick.run(ctx, ['#timer', true]);
  const state = tickStates.get(el);
  assert.equal(state.paused, false); assert.equal(state.currentMs, 5000); assert.ok(events.includes('tick'));
  pauseTick.run(ctx, ['#timer']);
  assert.doesNotThrow(() => resetTick.run(ctx, ['#missing']));
  assert.throws(() => resetTick.run(ctx, ['#orphan']), /no timer set/);
}));
