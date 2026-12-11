import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from '../../../src/core/context.js';
import getAttr from '../../../src/commands/attr/getAttr.js';
import getJson from '../../../src/commands/json/getJson.js';
import getText from '../../../src/commands/text/getText.js';

class FakeElement {
  constructor({ attrs = {}, textContent = '', value } = {}) {
    this.attrs = new Map(Object.entries(attrs)); this.textContent = textContent; this.value = value;
  }
  getAttribute(key) { return this.attrs.get(key) ?? null; }
}

function withElementGlobal(fn) {
  const had = Object.hasOwn(globalThis, 'Element'); const previous = globalThis.Element;
  globalThis.Element = FakeElement;
  return Promise.resolve().then(fn).finally(() => had ? globalThis.Element = previous : delete globalThis.Element);
}

test('getAttr handles key aliases, arrays, element targets and expression stores', async () => withElementGlobal(async () => {
  const one = new FakeElement({ attrs: { count: '2', label: 'Ada' } });
  const two = new FakeElement({ attrs: { count: '5' } });
  const ctx = createContext(); ctx.dom.query = selector => selector === '.items' ? [one, two] : [];
  assert.deepEqual(await getAttr.resolve(ctx, ['.items', ['count', 'counts']]), [2, 5]);
  assert.deepEqual(ctx.vars.counts, [2, 5]);
  assert.equal(await getAttr.resolve(ctx, [one, ['label', 'person'], '{upperCase(person)}']), 'ADA');
  assert.equal(ctx.vars.person, 'Ada');
  assert.equal(await getAttr.resolve(ctx, ['.missing', 'label']), undefined);
  assert.equal(await getAttr.resolve(ctx, [one, null]), undefined);
}));

test('getJson handles absent selectors and attributes without throwing', () => {
  const el = new FakeElement(); const ctx = createContext(); ctx.dom.query = selector => selector === '#one' ? [el] : [];
  assert.equal(getJson.resolve(ctx, ['#missing', 'data']), undefined);
  assert.equal(getJson.resolve(ctx, ['#one', 'data']), undefined);
});

test('getText reads multiple elements and stores expression output', () => {
  const ctx = createContext(); ctx.dom.query = () => [new FakeElement({ textContent: 'Ada' }), new FakeElement({ textContent: 'Lin' })];
  assert.deepEqual(getText.resolve(ctx, ['.names', 'names']), ['Ada', 'Lin']);
  assert.equal(getText.resolve(ctx, ['.names', 'names', '{joined = names[0] + "," + names[1]}']), 'Ada,Lin');
  assert.equal(ctx.vars.joined, 'Ada,Lin');
  ctx.dom.query = () => [];
  assert.equal(getText.resolve(ctx, ['.missing']), undefined);
});
