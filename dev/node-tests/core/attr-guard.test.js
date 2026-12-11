import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAttrName, checkAttrValue } from '../../../src/core/attrGuard.js';

test('checkAttrName accepts valid names and normalizes case', () => {
  assert.equal(checkAttrName('aria-label'), 'aria-label');
  assert.equal(checkAttrName('DATA-User.id'), 'data-user.id');
});

test('checkAttrName rejects malformed names and active-content attributes', () => {
  for (const name of ['', '1bad', 'bad name', 'onclick', 'ONerror', 'srcdoc']) {
    assert.throws(() => checkAttrName(name), /invalid attribute name|not allowed/);
  }
  assert.throws(() => checkAttrName(null), /invalid attribute name/);
});

test('checkAttrValue blocks script URLs after whitespace and control characters', () => {
  for (const value of ['javascript:alert(1)', ' java\nscript:alert(1)', 'vbscript:run', 'data:text/html,unsafe']) {
    assert.throws(() => checkAttrValue('href', value), /unsafe URL/);
  }
  assert.throws(() => checkAttrValue('src', 'data:text/html,unsafe'), /unsafe URL/);
});

test('checkAttrValue permits image data only in src and preserves safe values', () => {
  assert.equal(checkAttrValue('src', 'data:image/png;base64,abc'), 'data:image/png;base64,abc');
  assert.equal(checkAttrValue('href', '/docs?q=one'), '/docs?q=one');
  assert.equal(checkAttrValue('title', null), '');
});
