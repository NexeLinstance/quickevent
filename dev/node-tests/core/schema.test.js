import test from 'node:test';
import assert from 'node:assert/strict';
import { QEError } from '../../../src/core/errors.js';
import { registerValidator, validate, validateSafe } from '../../../src/core/schema.js';

const checks = [
  ['any', {}, true],
  ['string', 'value', true],
  ['string', 3, false],
  ['number', 2, true],
  ['number', Number.NaN, false],
  ['boolean', false, true],
  ['selector', '#item', true],
  ['selector', '', false],
  ['object', { key: 1 }, true],
  ['object', null, false],
  ['object', [], false],
  ['array', [], true],
  ['array', {}, false],
  ['function', () => {}, true],
  ['function', {}, false],
];

test('validateSafe supports all built-in types', () => {
  for (const [type, value, valid] of checks) {
    const error = validateSafe('example', [type], [value]);
    assert.equal(error === null, valid, `${type} should ${valid ? 'accept' : 'reject'} ${String(value)}`);
  }
});

test('validate returns true for valid required and optional arguments', () => {
  assert.equal(validate('example', ['string', 'number?'], ['value']), true);
  assert.equal(validate('example', ['string', 'number?'], ['value', 4]), true);
  assert.equal(validate('example', [], []), true);
});

test('missing, mistyped and extra arguments return detailed E010 errors', () => {
  const missing = validateSafe('setText', ['string'], []);
  const mistyped = validateSafe('setText', ['string'], [7]);
  const extra = validateSafe('setText', ['string'], ['ok', true]);

  for (const error of [missing, mistyped, extra]) {
    assert.ok(error instanceof QEError);
    assert.equal(error.code, 'E010');
    assert.equal(error.phase, 'validate');
  }
  assert.match(missing.message, /argument 1 must be string, got undefined \(missing\)/);
  assert.match(mistyped.message, /got number\(7\)/);
  assert.match(extra.message, /must be no extra arguments/);
  assert.equal(extra.details.index, 1);
});

test('optional arguments may be omitted but null is still type-checked', () => {
  assert.equal(validateSafe('example', ['string?'], [undefined]), null);
  assert.equal(validateSafe('example', ['string?'], [null]).code, 'E010');
});

test('validate throws the same structured error returned by validateSafe', () => {
  const expected = validateSafe('example', ['number'], ['not a number']);
  assert.throws(() => validate('example', ['number'], ['not a number']), error => {
    assert.ok(error instanceof QEError);
    assert.equal(error.code, expected.code);
    assert.equal(error.message, expected.message);
    return true;
  });
});

test('missing schemas are skipped; malformed and unknown schema types are rejected', () => {
  assert.equal(validateSafe('example', null, ['x']), null);
  assert.equal(validateSafe('example', 'string', ['x']), null);
  assert.throws(() => validateSafe('example', [''], ['x']), /schema: each entry/);
  assert.throws(() => validateSafe('example', ['notRegistered'], ['x']), /unknown type/);
});

test('registerValidator validates its arguments and adds a working type', () => {
  assert.throws(() => registerValidator('', () => true), /invalid arguments/);
  assert.throws(() => registerValidator('testType', 'not a function'), /invalid arguments/);

  registerValidator('testTypeForNodeTests', value => typeof value === 'string' && value.startsWith('qe:'));
  assert.equal(validateSafe('example', ['testTypeForNodeTests'], ['qe:value']), null);
  const invalid = validateSafe('example', ['testTypeForNodeTests'], ['other']);
  assert.ok(invalid instanceof QEError);
  assert.equal(invalid.code, 'E010');
});
