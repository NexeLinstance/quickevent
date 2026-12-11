import test from 'node:test';
import assert from 'node:assert/strict';
import { parseValue, serializeValue } from '../../../src/core/parseValue.js';

test('parseValue converts booleans, nulls and numeric strings while preserving whitespace text', () => {
  assert.equal(parseValue('True'), true); assert.equal(parseValue('False'), false); assert.equal(parseValue('None'), null);
  assert.equal(parseValue(' -3.25 '), -3.25); assert.equal(parseValue('  '), '  '); assert.equal(parseValue('001'), 1);
});

test('parseValue parses JSON collections and preserves invalid JSON as text', () => {
  assert.deepEqual(parseValue('[1,2]'), [1, 2]); assert.deepEqual(parseValue('{"ok":true}'), { ok: true });
  assert.equal(parseValue('{broken'), '{broken'); assert.equal(parseValue('plain text'), 'plain text');
});

test('serializeValue handles null, booleans, objects and circular references', () => {
  assert.equal(serializeValue(null), ''); assert.equal(serializeValue(false), 'false');
  assert.equal(serializeValue({ x: 1 }), '{"x":1}'); assert.equal(serializeValue(12), '12');
  const circular = {}; circular.self = circular; assert.equal(serializeValue(circular), '[object Object]');
});
