import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from '../../../src/core/context.js';
import setAttr from '../../../src/commands/attr/setAttr.js';
import getAttr from '../../../src/commands/attr/getAttr.js';
import removeAttr from '../../../src/commands/attr/removeAttr.js';
import setText from '../../../src/commands/text/setText.js';
import appendText from '../../../src/commands/text/appendText.js';
import prependText from '../../../src/commands/text/prependText.js';
import getText from '../../../src/commands/text/getText.js';
import addClass from '../../../src/commands/class/addClass.js';
import removeClass from '../../../src/commands/class/removeClass.js';
import toggleClass from '../../../src/commands/class/toggleClass.js';
import setClass from '../../../src/commands/class/setClass.js';

function globals(elements) {
  const keys = ['Element', 'document'];
  const previous = Object.fromEntries(keys.map(k => [k, { own: Object.hasOwn(globalThis, k), value: globalThis[k] }]));
  class FakeElement {
    constructor(text = '') {
      this.attributes = new Map(); this.textContent = text; this.className = '';
      this.classList = {
        add: (...names) => { const set = new Set(this.className.split(/\s+/).filter(Boolean)); names.forEach(x => set.add(x)); this.className = [...set].join(' '); },
        remove: (...names) => { const remove = new Set(names); this.className = this.className.split(/\s+/).filter(x => x && !remove.has(x)).join(' '); },
        toggle: name => { if (this.className.split(/\s+/).includes(name)) this.classList.remove(name); else this.classList.add(name); },
      };
    }
    getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    removeAttribute(name) { this.attributes.delete(name); }
    insertAdjacentText(position, value) { this.textContent = position === 'afterbegin' ? value + this.textContent : this.textContent + value; }
  }
  globalThis.Element = FakeElement;
  globalThis.document = { cookie: '', querySelectorAll: selector => selector === '.target' ? elements : [] };
  const restore = () => keys.forEach(k => previous[k].own ? globalThis[k] = previous[k].value : delete globalThis[k]);
  return { FakeElement, restore };
}

function ctxFor(elements) {
  return createContext({ reporter: { report() {} } });
}

test('attribute commands set, parse, alias and remove values', async () => {
  const { FakeElement, restore } = globals([]); const el = new FakeElement();
  try {
    const ctx = ctxFor([]); ctx.dom.query = selector => selector === el ? [el] : [];
    await setAttr.run(ctx, [el, 'data-count', 12]);
    assert.equal(el.getAttribute('data-count'), '12');
    const value = await getAttr.resolve(ctx, [el, ['data-count', 'count']]);
    assert.equal(value, 12); assert.equal(ctx.vars.count, 12);
    await removeAttr.run(ctx, [el, 'data-count']); assert.equal(el.getAttribute('data-count'), null);
  } finally { restore(); }
});

test('attribute writes reject event handlers and unsafe URLs', () => {
  const { FakeElement, restore } = globals([]); const el = new FakeElement();
  try {
    const ctx = ctxFor([]); ctx.dom.query = () => [el];
    assert.throws(() => setAttr.run(ctx, [el, 'onclick', 'alert(1)']), /not allowed/);
    assert.throws(() => setAttr.run(ctx, [el, 'href', 'javascript:alert(1)']), /unsafe URL/);
    assert.equal(el.attributes.size, 0);
  } finally { restore(); }
});

test('text commands replace, prepend, append and resolve text values', async () => {
  const { FakeElement, restore } = globals([]); const el = new FakeElement('old');
  try {
    const ctx = ctxFor([]); ctx.dom.query = () => [el];
    await setText.run(ctx, [el, 'base']);
    await prependText.run(ctx, [el, '<']); await appendText.run(ctx, [el, '>']);
    assert.equal(el.textContent, '<base>');
    const result = getText.resolve(ctx, [el, 'saved']);
    assert.equal(result, '<base>'); assert.equal(ctx.vars.saved, '<base>');
    await setText.run(ctx, [el, null]); assert.equal(el.textContent, '');
  } finally { restore(); }
});

test('class commands add, remove, toggle and replace multiple classes', async () => {
  const { FakeElement, restore } = globals([]); const el = new FakeElement();
  try {
    const ctx = ctxFor([]); ctx.dom.query = () => [el];
    await addClass.run(ctx, [el, 'one two']); assert.equal(el.className, 'one two');
    await removeClass.run(ctx, [el, 'one']); assert.equal(el.className, 'two');
    await toggleClass.run(ctx, [el, 'two three']); assert.equal(el.className, 'three');
    await setClass.run(ctx, [el, 'final']); assert.equal(el.className, 'final');
  } finally { restore(); }
});

test('DOM effects handle empty selections and delayed writes', async () => {
  const { FakeElement, restore } = globals([]); const el = new FakeElement();
  try {
    const ctx = ctxFor([]); ctx.dom.query = selector => selector === '.target' ? [el] : [];
    await setText.run(ctx, ['.missing', 'ignored']); assert.equal(el.textContent, '');
    const started = Date.now(); await setText.run(ctx, ['.target', 'delayed', 5]);
    assert.equal(el.textContent, 'delayed'); assert.ok(Date.now() - started >= 4);
  } finally { restore(); }
});
