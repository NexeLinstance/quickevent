import test from 'node:test';
import assert from 'node:assert/strict';
import { Registry } from '../../../src/core/registry.js';
import { QEError } from '../../../src/core/errors.js';

const command = (name, kind = 'effect') => ({ name, kind, run() {} });

test('constructor registers descriptors and lookup methods reflect them', () => {
  const effect = command('setText');
  const source = command('getText', 'source');
  const registry = new Registry([effect, source]);

  assert.equal(registry.has('setText'), true);
  assert.equal(registry.has('missing'), false);
  assert.equal(registry.get('setText'), effect);
  assert.equal(registry.get('missing'), null);
  assert.deepEqual(registry.names(), ['setText', 'getText']);
  assert.deepEqual(registry.byKind('source'), [source]);
  assert.deepEqual(registry.byKind('flow'), []);
});

test('register accepts every supported descriptor kind', () => {
  const registry = new Registry();
  for (const kind of ['effect', 'source', 'flow', 'preflight']) {
    registry.register(command(`command-${kind}`, kind));
  }

  assert.equal(registry.names().length, 4);
});

test('register rejects invalid descriptors and duplicate names', () => {
  const registry = new Registry();

  assert.throws(() => registry.register(null), /descriptor must be an object/);
  assert.throws(() => registry.register({ kind: 'effect' }), /descriptor.name/);
  assert.throws(() => registry.register(command('bad', 'unknown')), /invalid kind/);
  registry.register(command('unique'));
  assert.throws(() => registry.register(command('unique')), /duplicate command/);
});

test('require returns a descriptor and raises a contextual QEError when absent', () => {
  const registry = new Registry([command('click')]);
  assert.equal(registry.require('click').name, 'click');

  assert.throws(() => registry.require('clik', { attribute: 'click' }), error => {
    assert.ok(error instanceof QEError);
    assert.equal(error.code, 'E001');
    assert.equal(error.phase, 'dispatch');
    assert.equal(error.hint, 'Did you mean "click"?');
    assert.equal(error.attribute, 'click');
    return true;
  });
});
