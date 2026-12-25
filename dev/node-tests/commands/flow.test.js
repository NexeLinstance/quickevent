import test from 'node:test';
import assert from 'node:assert/strict';
import { runEffects } from '../../../src/core/interpreter.js';
import { createContext } from '../../../src/core/context.js';
import { Registry } from '../../../src/core/registry.js';
import flow from '../../../src/commands/flow/index.js';
import { logger } from '../../../src/core/logger.js';

function setup() {
  const seen = [];
  const marker = { name: 'mark', kind: 'effect', run(_ctx, [value]) { seen.push(value); } };
  const registry = new Registry([...flow, marker]);
  const ctx = createContext({ registry });
  return { ctx, seen };
}

test('if, elif and else select exactly the first matching branch', async () => {
  const { ctx, seen } = setup(); ctx.vars.ok = false; ctx.vars.also = true;
  await runEffects([
    ['if', '{ok}', [['mark', 'if']]],
    ['elif', '{also}', [['mark', 'elif']]],
    ['else', [['mark', 'else']]],
  ], ctx);
  assert.deepEqual(seen, ['elif']);
  assert.deepEqual(ctx.ifStack, [{ ran: true, active: false }]);
});

test('if evaluates and/or condition arrays', async () => {
  const { ctx, seen } = setup(); ctx.vars.a = true; ctx.vars.b = false; ctx.vars.c = true;
  await runEffects([['if', ['{a}', 'and', '{b}', 'or', '{c}'], [['mark', 'yes']]]], ctx);
  assert.deepEqual(seen, ['yes']);
});

test('if evaluates mixed template conditions like "{flag}==true"', async () => {
  const { ctx, seen } = setup();
  ctx.vars.flag = true;
  await runEffects([
    ['if', '{flag}==true', [['mark', 'on']]],
    ['else', [['mark', 'off']]],
  ], ctx);
  assert.deepEqual(seen, ['on']);

  const second = setup();
  second.ctx.vars.flag = false;
  await runEffects([
    ['if', '{flag}==true', [['mark', 'on']]],
    ['else', [['mark', 'off']]],
  ], second.ctx);
  assert.deepEqual(second.seen, ['off']);
});

test('for iterates arrays and objects, exposes index and restores prior variables', async () => {
  const { ctx, seen } = setup(); ctx.vars.item = 'original'; ctx.vars.index = 99;
  await runEffects([
    ['for', 'item', [10, 20], [['mark', '{item}']]],
    ['for', 'key,value', { a: 1, b: 2 }, [['mark', '{key}:{value}:{index}']]],
  ], ctx);
  assert.deepEqual(seen, [10, 20, 'a:1:0', 'b:2:1']);
  assert.equal(ctx.vars.item, 'original'); assert.equal(ctx.vars.index, 99);
  assert.deepEqual(ctx.loopStack, []);
});

test('for reports invalid variable arity and restores loop state', async () => {
  const wasDev = logger.isDevMode(); logger.setDevMode(false);
  const reports = [];
  try {
    const { ctx } = setup(); ctx.reporter = { report: (...args) => reports.push(args) };
    await runEffects([['for', 'a,b', [1], [['mark', 'never']]]], ctx);
    assert.equal(reports.length, 1);
    assert.match(reports[0][0].message, /array requires 1 variable/);
    assert.deepEqual(ctx.loopStack, []);
  } finally { logger.setDevMode(wasDev); }
});
