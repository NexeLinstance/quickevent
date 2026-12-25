import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTemplate, renderTemplate } from '../../../src/expr/template.js';

test('parseTemplate returns one text part for non-template input', () => {
  assert.deepEqual(parseTemplate('plain text'), [{ type: 'text', value: 'plain text' }]);
  assert.deepEqual(parseTemplate(null), [{ type: 'text', value: null }]);
});

test('parseTemplate separates text and expressions in order', () => {
  assert.deepEqual(parseTemplate('Hello {name}, id={user.id}!'), [
    { type: 'text', value: 'Hello ' },
    { type: 'expr', value: 'name' },
    { type: 'text', value: ', id=' },
    { type: 'expr', value: 'user.id' },
    { type: 'text', value: '!' },
  ]);
});

test('parseTemplate leaves unmatched opening braces as literal text', () => {
  assert.deepEqual(parseTemplate('Hello {name'), [
    { type: 'text', value: 'Hello ' },
    { type: 'text', value: '{name' },
  ]);
  assert.equal(renderTemplate('Hello {name', {}).value, 'Hello {name');
});

test('renderTemplate returns a bare expression value without string coercion', () => {
  const result = renderTemplate('{count}', { count: 5 });
  assert.deepEqual(result, { value: 5, store: null });
});

test('renderTemplate interpolates multiple expressions and renders null as empty text', () => {
  assert.equal(renderTemplate('Hello {name}; {maybe}', { name: 'Mina', maybe: null }).value, 'Hello Mina; ');
});

test('renderTemplate supports array and object bracket indexing', () => {
  const vars = {
    response: [{ name: 'v1.2.3', tag_name: '1.2.3' }],
    key: 'name',
  };

  assert.equal(renderTemplate('{response[0].name}', vars).value, 'v1.2.3');
  assert.equal(renderTemplate('{response[0][key]}', vars).value, 'v1.2.3');
  assert.equal(renderTemplate('{response["0"].tag_name}', vars).value, '1.2.3');
});

test('renderTemplate preserves plain text and supports empty strings', () => {
  assert.equal(renderTemplate('', {}).value, '');
  assert.equal(renderTemplate('plain text', {}).value, 'plain text');
});

test('renderTemplate propagates expression assignment into vars and reports its store', () => {
  const vars = { total: 2 };
  const result = renderTemplate('total={total += 3}', vars);

  assert.equal(result.value, 'total=5');
  assert.equal(vars.total, 5);
  assert.deepEqual(result.store, { key: 'total', value: 5, target: null });
});

test('renderTemplate includes the failing expression and useful cause in parse errors', () => {
  assert.throws(() => renderTemplate('value={1 + }', {}), error => {
    assert.match(error.message, /\{1 \+\}/);
    assert.doesNotMatch(error.message, /undefined/);
    assert.ok(error.message.length > 20);
    return true;
  });
});

test('renderTemplate adds expression context to evaluation errors', () => {
  assert.throws(() => renderTemplate('value={missing}', {}), /Template parse failed on "\{missing\}".*Unknown identifier: "missing"/);
});
