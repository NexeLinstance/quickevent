import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from '../../../src/core/context.js';
import setValue from '../../../src/commands/value/setValue.js';
import getValue from '../../../src/commands/value/getValue.js';
import addProps from '../../../src/commands/props/addProps.js';
import removeProps from '../../../src/commands/props/removeProps.js';
import toggleProps from '../../../src/commands/props/toggleProps.js';
import setProps from '../../../src/commands/props/setProps.js';
import addStyle from '../../../src/commands/style/addStyle.js';
import setStyle from '../../../src/commands/style/setStyle.js';
import removeStyle from '../../../src/commands/style/removeStyle.js';
import toggleStyle from '../../../src/commands/style/toggleStyle.js';

function environment() {
  const names = ['Element', 'document'];
  const saved = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));
  class FakeElement {
    constructor(value = '') {
      this.value = value; this.attrs = new Map(); this.styleMap = new Map();
      this.style = {
        setProperty: (key, val) => this.styleMap.set(key, String(val)),
        getPropertyValue: key => this.styleMap.get(key) ?? '',
        removeProperty: key => this.styleMap.delete(key),
        set cssText(_value) { this.owner.styleMap.clear(); },
        owner: this,
      };
    }
    setAttribute(name, value) { this.attrs.set(name, String(value)); }
    getAttribute(name) { return this.attrs.get(name) ?? null; }
    hasAttribute(name) { return this.attrs.has(name); }
    removeAttribute(name) { this.attrs.delete(name); }
  }
  globalThis.Element = FakeElement;
  globalThis.document = { cookie: '', querySelectorAll: () => [] };
  return { FakeElement, restore() { for (const name of names) saved[name].own ? globalThis[name] = saved[name].value : delete globalThis[name]; } };
}

test('getValue parses scalar values, writes alias and supports multiple matches', async () => {
  const env = environment();
  try {
    const one = new env.FakeElement('42'); const two = new env.FakeElement('true');
    const ctx = createContext(); ctx.dom.query = selector => selector === '.one' ? [one] : [one, two];
    assert.equal(getValue.resolve(ctx, ['.one', 'amount']), 42);
    assert.equal(ctx.vars.amount, 42);
    assert.deepEqual(getValue.resolve(ctx, '.all'), [42, true]);
  } finally { env.restore(); }
});

test('setValue converts nullish values to empty string and getValue aliases values', async () => {
  const env = environment();
  try {
    const el = new env.FakeElement('old'); const ctx = createContext(); ctx.dom.query = () => [el];
    await setValue.run(ctx, [el, null]); assert.equal(el.value, '');
    await setValue.run(ctx, [el, 17]); assert.equal(el.value, 17);
    assert.equal(getValue.resolve(ctx, [el, 'current']), 17);
    assert.equal(ctx.vars.current, 17);
  } finally { env.restore(); }
});

test('property commands add, remove, toggle and reset boolean attributes', async () => {
  const env = environment();
  try {
    const el = new env.FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
    await addProps.run(ctx, [el, 'disabled required']); assert.equal(el.getAttribute('disabled'), ''); assert.equal(el.hasAttribute('required'), true);
    await toggleProps.run(ctx, [el, 'disabled checked']); assert.equal(el.hasAttribute('disabled'), false); assert.equal(el.hasAttribute('checked'), true);
    await setProps.run(ctx, [el, 'readonly']); assert.equal(el.hasAttribute('readonly'), true); assert.equal(el.hasAttribute('required'), true); assert.equal(el.hasAttribute('checked'), true);
    await removeProps.run(ctx, [el, 'readonly']); assert.equal(el.hasAttribute('readonly'), false); assert.equal(el.attrs.size, 2);
    assert.throws(() => addProps.run(ctx, [el, 'onfocus']), /not allowed/);
  } finally { env.restore(); }
});

test('style commands parse declarations, replace/remove and toggle properties', async () => {
  const env = environment();
  try {
    const el = new env.FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
    await addStyle.run(ctx, [el, 'color: red; margin-top: 2px']);
    assert.equal(el.style.getPropertyValue('color'), 'red'); assert.equal(el.style.getPropertyValue('margin-top'), '2px');
    await toggleStyle.run(ctx, [el, 'color: blue']); assert.equal(el.style.getPropertyValue('color'), '');
    await toggleStyle.run(ctx, [el, 'color: blue']); assert.equal(el.style.getPropertyValue('color'), 'blue');
    await setStyle.run(ctx, [el, 'display: grid']); assert.equal(el.style.getPropertyValue('color'), ''); assert.equal(el.style.getPropertyValue('display'), 'grid');
    await removeStyle.run(ctx, [el, 'display']); assert.equal(el.style.getPropertyValue('display'), '');
    assert.throws(() => toggleStyle.run(ctx, [el, 'color']), /value is required/);
  } finally { env.restore(); }
});

test('getValue handles empty selections, missing value properties and expression results', () => {
  const env = environment();
  try {
    const first = new env.FakeElement('4'); const second = new env.FakeElement('6');
    const ctx = createContext(); ctx.vars.values = [4, 6];
    ctx.dom.query = selector => selector === '.values' ? [first, second] : selector === '.empty' ? [{ textContent: 'no value' }] : [];
    assert.equal(getValue.resolve(ctx, ['.missing', 'unused']), undefined);
    assert.equal(getValue.resolve(ctx, ['.empty', 'unused']), undefined);
    assert.equal(getValue.resolve(ctx, ['.values', 'numbers', '{sum(values)}']), 10);
    assert.deepEqual(ctx.vars.numbers, [4, 6]);
  } finally { env.restore(); }
});

test('getValue reads checked state for checkboxes', () => {
  const env = environment();
  try {
    const box = new env.FakeElement('on');
    box.type = 'checkbox';
    box.checked = true;
    const ctx = createContext(); ctx.dom.query = () => [box];

    assert.equal(getValue.resolve(ctx, [box, 'theme']), true);
    assert.equal(ctx.vars.theme, true);

    box.checked = false;
    assert.equal(getValue.resolve(ctx, [box, 'theme']), false);
    assert.equal(ctx.vars.theme, false);
  } finally { env.restore(); }
});
