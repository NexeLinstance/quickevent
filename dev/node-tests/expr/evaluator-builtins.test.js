import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../../../src/expr/evaluator.js';
import { parse } from '../../../src/expr/parser.js';

const run = (expression, vars = {}, ctx = {}) => evaluate(parse(expression), vars, ctx);

function value(expression, vars = {}, ctx = {}) {
  return run(expression, vars, ctx).value;
}

test('evaluate reads literals, arrays and own variables', () => {
  assert.equal(value('42'), 42);
  assert.equal(value('"hello"'), 'hello');
  assert.equal(value('True'), true);
  assert.equal(value('None'), null);
  assert.deepEqual(value('[1, false, [3]]'), [1, false, [3]]);
  assert.equal(value('customer.name', { customer: { name: 'Ada' } }), 'Ada');
});

test('evaluate resolves browser globals safely when no window exists', () => {
  assert.equal(value('window'), null);
  assert.equal(value('event'), null);
  assert.equal(value('window', { window: 'shadowed' }), 'shadowed');
});

test('evaluate supports unary and arithmetic operators', () => {
  assert.equal(value('!false'), true);
  assert.equal(value('-3'), -3);
  assert.equal(value('+"4"'), 4);
  assert.equal(value('2 + 3 * 4'), 14);
  assert.equal(value('2 ** 3'), 8);
  assert.equal(value('10 / 4'), 2.5);
  assert.equal(value('10 % 4'), 2);
});

test('evaluate supports comparisons and equality operators', () => {
  assert.equal(value('3 > 2'), true);
  assert.equal(value('3 >= 3'), true);
  assert.equal(value('2 < 3'), true);
  assert.equal(value('2 <= 2'), true);
  assert.equal(value('2 == "2"'), true);
  assert.equal(value('2 === "2"'), false);
  assert.equal(value('2 != 3'), true);
  assert.equal(value('2 !== "2"'), true);
});

test('logical and conditional expressions short-circuit', () => {
  assert.equal(value('false && missing'), false);
  assert.equal(value('true || missing'), true);
  assert.equal(value('"yes" && 7'), 7);
  assert.equal(value('0 || "fallback"'), 'fallback');
  assert.equal(value('true ? "left" : missing'), 'left');
  assert.equal(value('false ? missing : "right"'), 'right');
});

test('evaluate assigns variables and returns store metadata', () => {
  const vars = { total: 4 };
  const result = run('total += 3', vars);

  assert.equal(vars.total, 7);
  assert.equal(result.value, 7);
  assert.deepEqual(result.store, { key: 'total', value: 7, target: null });
  assert.equal(value('total = 1', vars), 1);
  assert.equal(vars.total, 1);
});

test('evaluate assigns object members and compound values', () => {
  const vars = { item: { count: 2, label: 'qe' } };
  assert.equal(value('item.count *= 3', vars), 6);
  assert.equal(value('item.label += "!"', vars), 'qe!');
  assert.deepEqual(vars.item, { count: 6, label: 'qe!' });
});

test('member access tolerates nullish values and computed keys', () => {
  const vars = { item: null, values: ['a', 'b'], key: 'name', user: { name: 'Lin' } };
  assert.equal(value('item.name', vars), undefined);
  assert.equal(value('values[1]', vars), 'b');
  assert.equal(value('user[key]', vars), 'Lin');
});

test('evaluate gives useful errors for unknown names and unsafe calls', () => {
  assert.throws(() => value('missing', { known: 1 }), /Unknown identifier: "missing".*known/);
  assert.throws(() => value('unknownFn(1)'), /Unknown function: "unknownFn"/);
  assert.throws(() => value('user.missing()', { user: { method() {} } }), /"missing" is not a function/);
  assert.throws(() => value('1 = 2'), /Assignment target must be an identifier or a member/);
  assert.throws(() => value('item.name = 2', { item: null }), /Cannot assign to null or undefined object/);
});

test('evaluate calls object methods with the correct this binding', () => {
  const user = {
    name: 'Ada',
    greet(prefix) { return `${prefix} ${this.name}`; },
  };
  assert.equal(value('user.greet("Hello")', { user }), 'Hello Ada');
});

test('evaluate resolves own window globals and calls their methods', () => {
  const hadWindow = Object.hasOwn(globalThis, 'window');
  const previousWindow = globalThis.window;
  const sent = [];
  globalThis.window = {
    chat: {
      send(message) { sent.push(message); return 'sent'; },
    },
  };
  try {
    assert.equal(value('chat.send("hello")'), 'sent');
    assert.deepEqual(sent, ['hello']);
    assert.equal(value('window.chat.send("again")'), 'sent');
    assert.deepEqual(sent, ['hello', 'again']);
  } finally {
    if (hadWindow) globalThis.window = previousWindow;
    else delete globalThis.window;
  }
});

test('evaluate reports unknown AST nodes and operators', () => {
  assert.throws(() => evaluate({ type: 'Unsupported' }, {}), /Unknown AST node/);
  assert.throws(() => evaluate({
    type: 'Binary', op: '???',
    left: { type: 'Literal', value: 1 },
    right: { type: 'Literal', value: 2 },
  }, {}), /Unknown binary operator/);
});

test('scopingSelector uses the nearest scope element when supplied', () => {
  const scope = { getAttribute: name => name === 'data-scoping' ? 'dialog-4' : null };
  const element = { closest: selector => selector === '[data-scoping]' ? scope : null };
  assert.equal(value('scopingSelector', {}, { _currentElement: element }), '[data-scoping="dialog-4"]');
  assert.equal(value('scopingSelector'), null);
});

test('numeric builtins work with scalar and nested-array arguments', () => {
  assert.equal(value('sum([1, 2], [3])'), 6);
  assert.equal(value('sub(10, 2, 1)'), 7);
  assert.equal(value('min([4, 1, 9])'), 1);
  assert.equal(value('max([4, 1, 9])'), 9);
  assert.equal(value('avg([2, 4, 6])'), 4);
  assert.equal(value('count(["a", "b"])'), 2);
  assert.equal(value('abs(-5)'), 5);
  assert.equal(value('floor(2.8)'), 2);
  assert.equal(value('ceil(2.1)'), 3);
  assert.equal(value('round(2.6)'), 3);
  assert.equal(value('sqrt(81)'), 9);
  assert.equal(value('pow(2, 5)'), 32);
});

test('string and collection builtins return expected values', () => {
  assert.equal(value('replace("abcabc", "ab", "x")'), 'xcxc');
  assert.equal(value('upperCase("Hello")'), 'HELLO');
  assert.equal(value('lowerCase("Hello")'), 'hello');
  assert.equal(value('trim("  hello  ")'), 'hello');
  assert.equal(value('slice("abcdef", 1, 4)'), 'bcd');
  assert.equal(value('length([1, 2, 3])'), 3);
  assert.equal(value('length("abc")'), 3);
  assert.equal(value('startsWith("quickevent", "quick")'), true);
  assert.equal(value('endsWith("quickevent", "event")'), true);
  assert.equal(value('indexOf("quickevent", "event")'), 5);
  assert.deepEqual(value('split("one,two", ",")'), ['one', 'two']);
  assert.deepEqual(value('split("one two")'), ['one', 'two']);
});
