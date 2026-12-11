import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from '../../../src/core/context.js';
import setJson from '../../../src/commands/json/setJson.js';
import getJson from '../../../src/commands/json/getJson.js';
import setLocalStorage from '../../../src/commands/storage/setLocalStorage.js';
import getLocalStorage from '../../../src/commands/storage/getLocalStorage.js';
import removeLocalStorage from '../../../src/commands/storage/removeLocalStorage.js';
import varCommand from '../../../src/commands/var/var.js';
import listCommand from '../../../src/commands/var/list.js';
import dictCommand from '../../../src/commands/var/dict.js';

function withGlobals(entries, fn) {
  const previous = Object.fromEntries(Object.keys(entries).map(k => [k, { own: Object.hasOwn(globalThis, k), value: globalThis[k] }]));
  Object.assign(globalThis, entries);
  return Promise.resolve().then(fn).finally(() => {
    for (const [key, old] of Object.entries(previous)) old.own ? globalThis[key] = old.value : delete globalThis[key];
  });
}

function fakeStorage() {
  const data = new Map();
  return {
    data,
    getItem: key => data.has(String(key)) ? data.get(String(key)) : null,
    setItem: (key, value) => data.set(String(key), String(value)),
    removeItem: key => data.delete(String(key)),
    clear: () => data.clear(),
  };
}

test('setJson and getJson round-trip object data and assign aliases', async () => {
  class FakeElement { attrs = new Map(); setAttribute(k, v) { this.attrs.set(k, String(v)); } getAttribute(k) { return this.attrs.get(k) ?? null; } }
  const el = new FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
  await setJson.run(ctx, [el, 'profile', { name: 'Ada', active: true }]);
  assert.deepEqual(getJson.resolve(ctx, [el, 'profile', 'profileData']), { name: 'Ada', active: true });
  assert.deepEqual(ctx.vars.profileData, { name: 'Ada', active: true });
  el.attrs.set('data-json-broken', '{');
  assert.throws(() => getJson.resolve(ctx, [el, 'broken']), /Invalid JSON/);
});

test('local storage round-trips JSON and leaves plain strings intact', async () => {
  const storage = fakeStorage();
  await withGlobals({ localStorage: storage }, async () => {
    const ctx = createContext();
    setLocalStorage.run(ctx, ['config', { enabled: true, count: 3 }]);
    assert.deepEqual(getLocalStorage.resolve(ctx, ['config', 'loaded']), { enabled: true, count: 3 });
    assert.deepEqual(ctx.vars.loaded, { enabled: true, count: 3 });
    storage.setItem('plain', 'not-json');
    assert.equal(getLocalStorage.resolve(ctx, ['plain']), 'not-json');
    assert.equal(getLocalStorage.resolve(ctx, ['absent', 'missing']), undefined);
    assert.equal(ctx.vars.missing, undefined);
  });
});

test('removeLocalStorage removes one key or clears all keys', async () => {
  const storage = fakeStorage();
  await withGlobals({ localStorage: storage }, async () => {
    storage.setItem('a', '1'); storage.setItem('b', '2');
    removeLocalStorage.run(createContext(), ['a']); assert.equal(storage.getItem('a'), null); assert.equal(storage.getItem('b'), '2');
    removeLocalStorage.run(createContext(), []); assert.equal(storage.data.size, 0);
  });
});

test('var, list and dict initialize appropriate values and reject unsafe names', () => {
  const ctx = createContext();
  varCommand.run(ctx, ['count', 4]); assert.equal(ctx.vars.count, 4);
  listCommand.run(ctx, ['items', [1, 2]]); assert.deepEqual(ctx.vars.items, [1, 2]);
  listCommand.run(ctx, ['fallback', 'bad']); assert.deepEqual(ctx.vars.fallback, []);
  dictCommand.run(ctx, ['record', { ok: true }]); assert.deepEqual(ctx.vars.record, { ok: true });
  dictCommand.run(ctx, ['empty', []]); assert.deepEqual(ctx.vars.empty, {});
  assert.throws(() => varCommand.run(ctx, ['constructor', 1]));
});
