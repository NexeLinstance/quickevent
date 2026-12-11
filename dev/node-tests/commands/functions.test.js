import test from 'node:test';
import assert from 'node:assert/strict';
import createFunc from '../../../src/commands/func/createFunc.js';
import callFunc from '../../../src/commands/func/callFunc.js';
import { createContext } from '../../../src/core/context.js';

function makeElement() {
  const attrs = new Map();
  return { _qeFunctions: {}, getAttribute: key => attrs.get(key) ?? null, setAttribute: (key, value) => attrs.set(key, String(value)) };
}

test('createFunc stores argument definitions and body on its element', async () => {
  const element = makeElement(); const ctx = createContext({ element, attribute: 'greet' });
  await createFunc.run(ctx, [['name', { punctuation: '!' }], [['log', 'body']]]);
  assert.deepEqual(element._qeFunctions.greet, { args: [{ name: 'name', default: undefined }, { name: 'punctuation', default: '!' }], body: [['log', 'body']] });
});

test('createFunc requires an attribute name and rejects unsafe argument names', async () => {
  await assert.rejects(createFunc.run(createContext({ element: makeElement() }), [['x'], []]), /must be used as an attribute/);
  const ctx = createContext({ element: makeElement(), attribute: 'bad' });
  await assert.rejects(createFunc.run(ctx, [['__proto__'], []]), /invalid argument name/);
});

test('callFunc binds args, applies defaults and restores caller vars', async () => {
  const element = makeElement(); element.setAttribute('format', JSON.stringify(['createFunc', ['name', { suffix: '!' }], [['body']]]));
  const ctx = createContext({ element }); ctx.dom.query = () => [element]; ctx.vars.name = 'outer';
  let bodySeen;
  await callFunc.run(ctx, ['format', '#target', ['Ada']], { runBody: async body => { bodySeen = body; assert.equal(ctx.vars.name, 'Ada'); assert.equal(ctx.vars.suffix, '!'); } });
  assert.deepEqual(bodySeen, [['body']]); assert.equal(ctx.vars.name, 'outer'); assert.equal(Object.hasOwn(ctx.vars, 'suffix'), false);
});

test('callFunc restores vars after body errors and validates definition structure', async () => {
  const element = makeElement(); element.setAttribute('fn', JSON.stringify(['createFunc', ['value'], [['body']]]));
  const ctx = createContext({ element }); ctx.dom.query = () => [element]; ctx.vars.value = 7;
  await assert.rejects(callFunc.run(ctx, ['fn', '#target', [9]], { runBody: async () => { throw new Error('body failed'); } }), /body failed/);
  assert.equal(ctx.vars.value, 7);
  element.setAttribute('fn', 'not-json');
  await assert.rejects(callFunc.run(ctx, ['fn', '#target'], { runBody: async () => {} }), /invalid JSON/);
  element.setAttribute('fn', JSON.stringify(['other', [], []]));
  await assert.rejects(callFunc.run(ctx, ['fn', '#target'], { runBody: async () => {} }), /not a valid function/);
});

test('callFunc rejects missing targets, malformed definitions and unsafe argument names', async () => {
  const ctx = createContext(); ctx.dom.query = () => [];
  await assert.rejects(callFunc.run(ctx, ['fn', '#missing'], { runBody: async () => {} }), /target element.*not found/);
  const el = makeElement(); ctx.dom.query = () => [el];
  el.setAttribute('fn', '{');
  await assert.rejects(callFunc.run(ctx, ['fn', '#target'], { runBody: async () => {} }), /invalid JSON/);
  el.setAttribute('fn', JSON.stringify(['createFunc', ['constructor'], []]));
  await assert.rejects(callFunc.run(ctx, ['fn', '#target'], { runBody: async () => {} }), /invalid argument name/);
});
