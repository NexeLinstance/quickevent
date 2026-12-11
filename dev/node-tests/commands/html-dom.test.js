import test from 'node:test';
import assert from 'node:assert/strict';
import getElement from '../../../src/commands/dom/getElement.js';
import setHtmlTrust from '../../../src/commands/html/setHtmlTrust.js';
import appendHtmlTrust from '../../../src/commands/html/appendHtmlTrust.js';
import prependHtmlTrust from '../../../src/commands/html/prependHtmlTrust.js';
import setHtml from '../../../src/commands/html/setHtml.js';
import { createContext } from '../../../src/core/context.js';

class FakeElement {
  constructor() { this.attrs = new Map(); this.innerHTML = ''; this.textContent = ''; }
  getAttribute(name) { return this.attrs.get(name) ?? null; }
  setAttribute(name, value) { this.attrs.set(name, String(value)); }
  removeAttribute(name) { this.attrs.delete(name); }
  insertAdjacentHTML(position, value) { this.innerHTML = position === 'afterbegin' ? value + this.innerHTML : this.innerHTML + value; }
}

test('getElement wraps attributes and reflects property writes to the element', () => {
  const el = new FakeElement(); el.setAttribute('aria-label', 'before');
  const ctx = createContext(); ctx.dom.query = () => [el];
  const wrapped = getElement.resolve(ctx, ['#target', 'node']);
  assert.equal(ctx.vars.node, wrapped); assert.equal(wrapped['aria-label'], 'before');
  wrapped['aria-label'] = 'after'; assert.equal(el.getAttribute('aria-label'), 'after');
  wrapped.textContent = 'hello'; assert.equal(el.textContent, 'hello');
  wrapped.hidden = true; assert.equal(el.getAttribute('hidden'), '');
  wrapped.hidden = false; assert.equal(el.getAttribute('hidden'), null);
});

test('getElement data proxy parses, mutates and serializes nested data', () => {
  const el = new FakeElement(); el.setAttribute('data-user-settings', '{"enabled":true,"tags":["a"]}');
  const ctx = createContext(); ctx.dom.query = () => [el];
  const node = getElement.resolve(ctx, ['#target', 'node']);
  assert.equal(node.data.userSettings.enabled, true);
  node.data.userSettings.enabled = false;
  assert.deepEqual(JSON.parse(el.getAttribute('data-user-settings')), { enabled: false, tags: ['a'] });
  node.data.userSettings.tags.push('b');
  assert.deepEqual(JSON.parse(el.getAttribute('data-user-settings')).tags, ['a', 'b']);
});

test('getElement array proxy broadcasts writes and supports indexed access', () => {
  const first = new FakeElement(); const second = new FakeElement();
  const ctx = createContext(); ctx.dom.query = () => [first, second];
  const nodes = getElement.resolve(ctx, ['.items', 'nodes']);
  assert.equal(nodes.length, 2); assert.equal(nodes[0].textContent, '');
  assert.deepEqual(nodes.map(node => node.textContent), ['', '']);
  nodes.textContent = 'shared'; assert.equal(first.textContent, 'shared'); assert.equal(second.textContent, 'shared');
  assert.deepEqual(nodes.map(node => node.textContent), ['shared', 'shared']);
});

test('trusted HTML commands replace, prepend and append raw HTML', async () => {
  const el = new FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
  await setHtmlTrust.run(ctx, [el, '<b>base</b>']);
  await prependHtmlTrust.run(ctx, [el, '<i>first</i>']);
  await appendHtmlTrust.run(ctx, [el, '<u>last</u>']);
  assert.equal(el.innerHTML, '<i>first</i><b>base</b><u>last</u>');
  await setHtmlTrust.run(ctx, [el, null]); assert.equal(el.innerHTML, '');
});

test('sanitized HTML command fails closed when no DOM purifier is available', async () => {
  const el = new FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
  const warn = console.warn; const error = console.error;
  console.warn = () => {}; console.error = () => {};
  try {
    await setHtml.run(ctx, [el, '<script>unsafe()</script>']);
    assert.equal(el.innerHTML, '');
  } finally { console.warn = warn; console.error = error; }
});

test('sanitized append and prepend commands also fail closed without a purifier', async () => {
  const el = new FakeElement(); const ctx = createContext(); ctx.dom.query = () => [el];
  const warn = console.warn; const error = console.error;
  console.warn = () => {}; console.error = () => {};
  try {
    const { default: appendHtml } = await import('../../../src/commands/html/appendHtml.js');
    const { default: prependHtml } = await import('../../../src/commands/html/prependHtml.js');
    await appendHtml.run(ctx, [el, '<img src=x onerror=alert(1)>']);
    await prependHtml.run(ctx, [el, '<script>unsafe()</script>']);
    assert.equal(el.innerHTML, '');
  } finally { console.warn = warn; console.error = error; }
});
