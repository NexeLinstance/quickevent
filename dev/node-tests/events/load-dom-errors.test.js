import test from 'node:test';
import assert from 'node:assert/strict';
import { attachEvents } from '../../../src/events/delegate.js';
import { Registry } from '../../../src/core/registry.js';

async function runLoadDom(raw) {
  const names = ['Element', 'document'];
  const previous = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));
  const errors = [];
  const element = { getAttribute: name => name === 'loadDom' ? raw : null, tagName: 'DIV', id: 'startup' };
  class FakeElement {}
  globalThis.Element = FakeElement;
  globalThis.document = {
    cookie: '', readyState: 'complete',
    addEventListener() {},
    querySelector() { return this; },
    querySelectorAll: selector => selector === '[loadDom]' ? [element] : [],
  };
  const reporter = { report: (...args) => errors.push(args) };
  attachEvents({ registry: new Registry([]), reporter });
  await new Promise(resolve => setImmediate(resolve));
  for (const name of names) previous[name].own ? globalThis[name] = previous[name].value : delete globalThis[name];
  return { errors, element };
}

test('loadDom reports malformed JSON with the loadDom attribute context', async () => {
  const { errors, element } = await runLoadDom('{bad json');
  assert.equal(errors.length, 1);
  assert.equal(errors[0][0].code, 'E002');
  assert.equal(errors[0][0].attribute, 'loadDom');
  assert.equal(errors[0][1].element, element);
});

test('loadDom skips empty attributes without reporting an error', async () => {
  const { errors } = await runLoadDom('');
  assert.equal(errors.length, 0);
});
