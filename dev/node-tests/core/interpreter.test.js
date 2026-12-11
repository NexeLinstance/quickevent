import test from 'node:test';
import assert from 'node:assert/strict';
import { runEffects } from '../../../src/core/interpreter.js';
import { createContext } from '../../../src/core/context.js';
import { Registry } from '../../../src/core/registry.js';
import { logger } from '../../../src/core/logger.js';

function context(descriptors = []) {
  return createContext({ registry: new Registry(descriptors), reporter: { report() {} } });
}

test('runEffects runs effects concurrently unless then requests a wait', async () => {
  const events = [];
  const registry = new Registry([{ name: 'task', kind: 'effect', run: async (_ctx, [label, ms]) => {
    events.push(`start:${label}`); await new Promise(resolve => setTimeout(resolve, ms)); events.push(`end:${label}`);
  }}]);
  await runEffects([['task', 'slow', 25], ['task', 'fast', 2]], createContext({ registry }));
  assert.deepEqual(events, ['start:slow', 'start:fast', 'end:fast', 'end:slow']);

  events.length = 0;
  await runEffects([['task', 'first', 15], ['then'], ['task', 'second', 0]], createContext({ registry }));
  assert.deepEqual(events, ['start:first', 'end:first', 'start:second', 'end:second']);
});

test('runEffects awaits explicit wait after flushing previous effects', async () => {
  const events = [];
  const registry = new Registry([
    { name: 'task', kind: 'effect', run: async (_ctx, [label]) => { await new Promise(r => setTimeout(r, 4)); events.push(label); } },
    { name: 'wait', kind: 'effect', schema: [], run: async () => { events.push('wait'); } },
  ]);
  await runEffects([['task', 'before'], ['wait'], ['task', 'after']], createContext({ registry }));
  assert.deepEqual(events, ['before', 'wait', 'after']);
});

test('runEffects reports unknown commands, invalid effects, resolution and schema errors', async () => {
  const wasDev = logger.isDevMode();
  logger.setDevMode(true);
  const groups = [];
  const table = console.table;
  const group = console.groupCollapsed;
  const groupEnd = console.groupEnd;
  console.table = rows => groups.push(rows);
  console.groupCollapsed = () => {};
  console.groupEnd = () => {};
  try {
    const registry = new Registry([{ name: 'needsNumber', kind: 'effect', schema: ['number'], run() {} }]);
    const ctx = createContext({ registry });
    await runEffects([['unknown'], 4, ['needsNumber', 'not-a-number']], ctx);
    const entries = groups.flat();
    assert.equal(entries.length, 3);
    assert.match(entries[0].error, /Unknown|unknown|command/i);
    assert.equal(entries[1].type, 'invalid');
    assert.match(entries[2].error, /number/i);
  } finally { console.table = table; console.groupCollapsed = group; console.groupEnd = groupEnd; logger.setDevMode(wasDev); }
});

test('runEffects sends runtime errors to reporter outside dev mode', async () => {
  const wasDev = logger.isDevMode(); logger.setDevMode(false);
  const reports = [];
  try {
    const registry = new Registry([{ name: 'explode', kind: 'effect', run() { throw new Error('boom'); } }]);
    const ctx = createContext({ registry, reporter: { report: (...args) => reports.push(args) } });
    await runEffects([['explode']], ctx);
    assert.equal(reports.length, 1);
    assert.match(reports[0][0].message, /boom/);
    assert.equal(reports[0][1].command.name, 'explode');
  } finally { logger.setDevMode(wasDev); }
});

test('runEffects evaluates expressions and stores their result', async () => {
  const ctx = context(); ctx.vars.n = 6;
  await runEffects('{answer = n + 2}', ctx);
  assert.equal(ctx.vars.answer, 8);
});
