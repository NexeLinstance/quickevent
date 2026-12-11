import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from '../../../src/expr/tokenizer.js';
import { parse } from '../../../src/expr/parser.js';

function expectCodedThrow(fn, code, pos) {
  assert.throws(fn, error => {
    assert.equal(error.code, code);
    if (pos !== undefined) assert.equal(error.pos, pos);
    return true;
  });
}

test('tokenize emits positioned numbers, identifiers and end marker', () => {
  assert.deepEqual(tokenize('total + 12'), [
    { type: 'ident', value: 'total', pos: 0 },
    { type: 'op', value: '+', pos: 6 },
    { type: 'number', value: 12, pos: 8 },
    { type: 'eof', value: null, pos: 10 },
  ]);
});

test('tokenize matches longer operators before their prefixes', () => {
  const values = tokenize('=== == ** && || <= +=').filter(token => token.type === 'op').map(token => token.value);
  assert.deepEqual(values, ['===', '==', '**', '&&', '||', '<=', '+=']);
});

test('tokenize supports quoted strings and escaped characters', () => {
  const tokens = tokenize("'it\\'s' \"a\\\"b\"");
  assert.deepEqual(tokens.slice(0, 2).map(({ type, value }) => ({ type, value })), [
    { type: 'string', value: "it's" },
    { type: 'string', value: 'a"b' },
  ]);
});

test('tokenize normalizes Python-style booleans and None', () => {
  assert.deepEqual(tokenize('True False None').slice(0, 3).map(token => token.value), ['true', 'false', 'null']);
});

test('tokenize throws coded errors with the offending position', () => {
  expectCodedThrow(() => tokenize('name @'), 'E004', 5);
  expectCodedThrow(() => tokenize("'unfinished"), 'E005', 0);
  expectCodedThrow(() => tokenize('"unfinished'), 'E005', 0);
});

test('parse handles literals, arrays, member access and calls', () => {
  assert.deepEqual(parse('[1, true, null]'), {
    type: 'Array',
    items: [
      { type: 'Literal', value: 1 },
      { type: 'Literal', value: true },
      { type: 'Literal', value: null },
    ],
  });
  assert.deepEqual(parse('user.profile.name'), {
    type: 'Member',
    object: {
      type: 'Member',
      object: { type: 'Identifier', name: 'user' },
      property: 'profile',
    },
    property: 'name',
  });
  assert.equal(parse('sum(1, 2)').type, 'Call');
  assert.equal(parse('items[index]').type, 'Member');
});

test('parse respects operator precedence and builds conditional expressions', () => {
  const tree = parse('1 + 2 * 3 === 7 && true || false');
  assert.equal(tree.type, 'Binary');
  assert.equal(tree.op, '||');
  assert.equal(tree.left.op, '&&');
  assert.equal(tree.left.left.op, '===');
  assert.equal(tree.left.left.left.op, '+');
  assert.equal(tree.left.left.left.right.op, '*');

  assert.equal(parse('ready ? yes : no').type, 'Conditional');
});

test('parse handles unary operators and parenthesized expressions', () => {
  const tree = parse('!(count + 1)');
  assert.equal(tree.type, 'Unary');
  assert.equal(tree.op, '!');
  assert.equal(tree.arg.type, 'Binary');
  assert.equal(parse('-2').arg.type, 'Literal');
});

test('parse reports malformed and incomplete expressions', () => {
  expectCodedThrow(() => parse('1 +'), 'E004', 3);
  expectCodedThrow(() => parse('1 2'), 'E004', 2);
  expectCodedThrow(() => parse(''), 'E004', 0);
  expectCodedThrow(() => parse('(1 + 2'), 'E004', 6);
});
