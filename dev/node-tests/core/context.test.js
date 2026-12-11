import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext, Scheduler } from '../../../src/core/context.js';
import { Registry } from '../../../src/core/registry.js';

function restoreGlobal(name, previous, hadOwn) {
  if (hadOwn) globalThis[name] = previous;
  else delete globalThis[name];
}

test('createContext initializes execution state and accepts injected services', () => {
  const element = { id: 'button' };
  const event = { type: 'click' };
  const registry = new Registry([]);
  const reports = [];
  const reporter = { report: (...args) => reports.push(args) };
  const ctx = createContext({ element, event, attribute: 'click', registry, reporter });

  assert.equal(ctx.element, element);
  assert.equal(ctx.event, event);
  assert.equal(ctx.attribute, 'click');
  assert.equal(ctx._currentElement, element);
  assert.equal(ctx.registry, registry);
  assert.equal(ctx.reporter, reporter);
  assert.equal(Object.getPrototypeOf(ctx.vars), null);
  assert.equal(ctx.vars._currentElement, element);
  assert.deepEqual(ctx.ifStack, []);
  assert.deepEqual(ctx.loopStack, []);
  assert.equal(ctx.response, null);
  assert.equal(ctx.ok, true);
  assert.equal(ctx.statusCode, null);
  assert.equal(ctx.statusMessage, null);
  assert.equal(ctx.tick, null);
  assert.equal(ctx.pendingAjax, null);
});

test('createContext supplies default registry, reporter and scheduler', () => {
  const ctx = createContext();
  assert.ok(ctx.registry instanceof Registry);
  assert.equal(ctx.registry.names().length, 0);
  assert.ok(ctx.scheduler instanceof Scheduler);
  assert.equal(typeof ctx.reporter.report, 'function');
});

test('context report adds execution context and allows extra fields', () => {
  const calls = [];
  const ctx = createContext({
    element: { id: 'origin' }, event: { type: 'submit' }, attribute: 'submit',
    reporter: { report: (error, details) => calls.push({ error, details }) },
  });
  const error = new Error('broken');
  ctx.report(error, { command: { name: 'save', index: 2 }, attribute: 'custom' });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].error, error);
  assert.equal(calls[0].details.element.id, 'origin');
  assert.equal(calls[0].details.event.type, 'submit');
  assert.equal(calls[0].details.attribute, 'custom');
  assert.deepEqual(calls[0].details.command, { name: 'save', index: 2 });
});

test('resetBranch clears the if stack', () => {
  const ctx = createContext();
  ctx.ifStack.push({ active: true });
  ctx.resetBranch();
  assert.deepEqual(ctx.ifStack, []);
});

test('context DOM helpers query elements and apply callbacks', async () => {
  const hadElement = Object.hasOwn(globalThis, 'Element');
  const hadDocument = Object.hasOwn(globalThis, 'document');
  const previousElement = globalThis.Element;
  const previousDocument = globalThis.document;
  class FakeElement {}
  const first = new FakeElement();
  const second = new FakeElement();
  const seen = [];
  globalThis.Element = FakeElement;
  globalThis.document = { querySelectorAll: selector => selector === '.items' ? [first, second] : [] };

  try {
    const ctx = createContext();
    assert.deepEqual(ctx.dom.query(first), [first]);
    assert.deepEqual(ctx.dom.query('.items'), [first, second]);
    assert.deepEqual(ctx.dom.query(5), []);
    await ctx.dom.each('.items', element => seen.push(element));
    assert.deepEqual(seen, [first, second]);
  } finally {
    restoreGlobal('Element', previousElement, hadElement);
    restoreGlobal('document', previousDocument, hadDocument);
  }
});

test('Scheduler collects promises, swallows rejection, flushes once and clears', async () => {
  const scheduler = new Scheduler();
  let completed = false;
  scheduler.push(Promise.resolve().then(() => { completed = true; }));
  scheduler.push(Promise.reject(new Error('expected rejection')));
  scheduler.push({ then(resolve) { resolve(); } });

  assert.equal(scheduler.pending.length, 2);
  await scheduler.flush();
  assert.equal(completed, true);
  assert.equal(scheduler.pending.length, 0);
  await scheduler.flush();
  scheduler.push(Promise.resolve());
  scheduler.clear();
  assert.equal(scheduler.pending.length, 0);
});

test('context runBody delegates to interpreter and shares vars by default', async () => {
  const registry = new Registry([{
    name: 'setTestValue', kind: 'effect',
    run(ctx, [key, value]) { ctx.vars[key] = value; },
  }]);
  const ctx = createContext({ registry });
  await ctx.runBody([['setTestValue', 'answer', 42]]);
  assert.equal(ctx.vars.answer, 42);
});

test('context runBody can override subcontext values for nested execution', async () => {
  const registry = new Registry([{
    name: 'recordTarget', kind: 'effect',
    run(ctx) { ctx.vars.seenTarget = ctx.element.id; },
  }]);
  const ctx = createContext({ registry, element: { id: 'outer' } });
  await ctx.runBody([['recordTarget']], { element: { id: 'inner' } });
  assert.equal(ctx.vars.seenTarget, 'inner');
});
