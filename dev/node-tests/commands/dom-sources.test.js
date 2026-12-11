import test from 'node:test';
import assert from 'node:assert/strict';
import addAttr from '../../../src/commands/attr/addAttr.js';
import getHtml from '../../../src/commands/html/getHtml.js';
import { createContext } from '../../../src/core/context.js';

class FakeElement {
  constructor(html) { this.innerHTML = html; this.attrs = new Map(); }
  setAttribute(name, value) { this.attrs.set(name, String(value)); }
  getAttribute(name) { return this.attrs.get(name) ?? null; }
}

test('addAttr adds stringified attribute values across matched elements', async () => {
  const first = new FakeElement(''); const second = new FakeElement('');
  const ctx = createContext(); ctx.dom.query = () => [first, second];
  await addAttr.run(ctx, ['.items', 'data-ready', true]);
  assert.equal(first.getAttribute('data-ready'), 'true');
  assert.equal(second.getAttribute('data-ready'), 'true');
});

test('getHtml returns one or many values and stores an optional alias', () => {
  const first = new FakeElement('<b>A</b>'); const second = new FakeElement('<i>B</i>');
  const ctx = createContext(); ctx.dom.query = selector => selector === '#one' ? [first] : [first, second];
  assert.equal(getHtml.resolve(ctx, ['#one', 'markup']), '<b>A</b>');
  assert.equal(ctx.vars.markup, '<b>A</b>');
  assert.deepEqual(getHtml.resolve(ctx, ['.items']), ['<b>A</b>', '<i>B</i>']);
});

test('getHtml can render a template using the captured HTML alias', () => {
  const el = new FakeElement('<strong>ready</strong>'); const ctx = createContext(); ctx.dom.query = () => [el];
  const output = getHtml.resolve(ctx, ['#one', 'markup', 'HTML:{markup}']);
  assert.equal(output, 'HTML:<strong>ready</strong>');
  assert.equal(ctx.vars.markup, '<strong>ready</strong>');
});
