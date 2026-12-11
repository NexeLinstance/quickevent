import test from 'node:test';
import assert from 'node:assert/strict';
import { Registry } from '../../../src/core/registry.js';
import { resolveArg, resolveAll, resolveSourceArgs } from '../../../src/core/resolver.js';

function makeContext(descriptors = [], vars = {}, element = { id: 'target' }) {
  return {
    element,
    vars: Object.assign(Object.create(null), vars),
    registry: new Registry(descriptors),
  };
}

test('resolveArg preserves literals and resolves this to the current element', async () => {
  const element = { id: 'current' };
  const ctx = makeContext([], {}, element);
  assert.equal(await resolveArg(12, ctx), 12);
  assert.equal(await resolveArg(null, ctx), null);
  assert.equal(await resolveArg('this', ctx), element);
  assert.equal(await resolveArg('this', makeContext([], {}, null)), null);
});

test('resolveArg renders templates and applies assignments to vars', async () => {
  const ctx = makeContext([], { name: 'Nora', total: 3 });
  assert.equal(await resolveArg('Hello {name}', ctx), 'Hello Nora');
  assert.equal(await resolveArg('{total += 2}', ctx), 5);
  assert.equal(ctx.vars.total, 5);
});

test('resolveArg recursively resolves literal arrays and objects', async () => {
  const ctx = makeContext([], { value: 4 });
  assert.deepEqual(await resolveArg(['{value}', { label: 'n={value}' }], ctx), [
    4,
    { label: 'n=4' },
  ]);
});

test('resolveArg runs nested source commands and returns their values', async () => {
  const source = {
    name: 'sumSource', kind: 'source',
    resolve: (_ctx, args) => args.reduce((sum, item) => sum + item, 0),
  };
  const ctx = makeContext([source]);
  assert.equal(await resolveArg(['sumSource', 2, 3], ctx), 5);
});

test('resolveArg rejects nested effects and sources without a value', async () => {
  const ctx = makeContext([
    { name: 'effect', kind: 'effect', run() {} },
    { name: 'empty', kind: 'source', resolve: () => undefined },
  ]);

  await assert.rejects(resolveArg(['effect'], ctx), error => error.code === 'E011');
  await assert.rejects(resolveArg(['empty'], ctx), error => error.code === 'E012');
});

test('resolveAll processes arguments in order', async () => {
  const seen = [];
  const source = {
    name: 'mark', kind: 'source',
    async resolve(_ctx, [value]) { seen.push(value); return value; },
  };
  const ctx = makeContext([source]);

  assert.deepEqual(await resolveAll([['mark', 1], ['mark', 2]], ctx), [1, 2]);
  assert.deepEqual(seen, [1, 2]);
});

test('resolveSourceArgs renders a selector but preserves the final expression template', async () => {
  const ctx = makeContext([], { id: 17, name: 'Nora' });
  const args = await resolveSourceArgs(['#panel-{id}', 'label', '{upperCase(name)}'], ctx);

  assert.deepEqual(args, ['#panel-17', 'label', '{upperCase(name)}']);
});

test('resolveSourceArgs keeps other plain template strings raw', async () => {
  const ctx = makeContext([], { name: 'Nora' });
  const args = await resolveSourceArgs(['#panel', 'hello {name}', 3], ctx);
  assert.deepEqual(args, ['#panel', 'hello {name}', 3]);
});

test('resolveSourceArgs resolves object values and nested sources', async () => {
  const source = { name: 'lookup', kind: 'source', resolve: (_ctx, [v]) => `found:${v}` };
  const ctx = makeContext([source], { name: 'Ada' });
  const args = await resolveSourceArgs(['#panel', { greeting: 'Hi {name}', result: ['lookup', 'x'] }], ctx);

  assert.deepEqual(args, ['#panel', { greeting: 'Hi Ada', result: 'found:x' }]);
});
