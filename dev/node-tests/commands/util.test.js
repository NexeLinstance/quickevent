import test from 'node:test';
import assert from 'node:assert/strict';
import wait from '../../../src/commands/util/wait.js';
import debounce from '../../../src/commands/util/debounce.js';
import focus from '../../../src/commands/util/focus.js';
import blur from '../../../src/commands/util/blur.js';
import redirect from '../../../src/commands/util/redirect.js';
import scrollTo from '../../../src/commands/util/scrollTo.js';
import copyClipboard from '../../../src/commands/util/copyClipboard.js';
import pasteClipboard from '../../../src/commands/util/pasteClipboard.js';
import { createContext } from '../../../src/core/context.js';

async function withGlobals(values, fn) {
  const saved = Object.fromEntries(Object.keys(values).map(k => [k, { own: Object.hasOwn(globalThis, k), value: globalThis[k] }]));
  Object.assign(globalThis, values);
  try { await fn(); } finally { for (const [k, v] of Object.entries(saved)) v.own ? globalThis[k] = v.value : delete globalThis[k]; }
}

test('wait and debounce resolve after their requested delay', async () => {
  const el = { tagName: 'BUTTON' }; const ctx = createContext({ element: el });
  const start = Date.now(); await wait.run(ctx, [6]); assert.ok(Date.now() - start >= 5);
  const debounceStart = Date.now(); await debounce.run(ctx, [6]); assert.ok(Date.now() - debounceStart >= 5);
});

test('focus and blur call matching element methods and ignore missing targets', () => {
  const calls = []; const el = { focus: () => calls.push('focus'), blur: () => calls.push('blur') };
  const ctx = createContext(); ctx.dom.query = selector => selector === '#el' ? [el] : [];
  focus.run(ctx, ['#el']); blur.run(ctx, ['#el']); focus.run(ctx, ['#missing']); blur.run(ctx, ['#missing']);
  assert.deepEqual(calls, ['focus', 'blur']);
});

test('redirect resolves relative URLs and rejects unsafe schemes', async () => {
  const assigned = [];
  await withGlobals({ window: { location: { href: 'https://app.test/base', assign: url => assigned.push(url) } } }, async () => {
    redirect.run(createContext(), ['/next']);
    assert.deepEqual(assigned, ['https://app.test/next']);
    assert.throws(() => redirect.run(createContext(), ['javascript:alert(1)']), /unsafe scheme/);
    assert.throws(() => redirect.run(createContext(), ['mailto:a@example.test']), /unsafe protocol/);
  });
});

test('scrollTo supports absolute positions, element targets and parent containers', async () => {
  const calls = []; const target = { scrollIntoView: opts => calls.push(['into', opts]), getBoundingClientRect: () => ({ top: 80, left: 35 }) };
  const parent = { scrollTop: 10, scrollLeft: 5, getBoundingClientRect: () => ({ top: 20, left: 10 }), scrollTo: opts => calls.push(['parent', opts]) };
  await withGlobals({ window: { scrollTo: opts => calls.push(['window', opts]) } }, async () => {
    const ctx = createContext(); ctx.dom.query = selector => selector === '#target' ? [target] : selector === '#parent' ? [parent] : [];
    scrollTo.run(ctx, [120]); scrollTo.run(ctx, ['#target']); scrollTo.run(ctx, ['#target', '#parent']);
    assert.deepEqual(calls[0], ['window', { top: 120, left: 0, behavior: 'smooth' }]);
    assert.equal(calls[1][0], 'into');
    assert.deepEqual(calls[2], ['parent', { top: 70, left: 30, behavior: 'smooth' }]);
  });
});

test('clipboard commands read and write text, with failures propagated', async () => {
  const copied = []; const el = { value: 'from-input', textContent: 'text', setValue(value) { this.value = value; } };
  const ctx = createContext(); ctx.dom.query = selector => selector === '#input' ? [el] : [];
  await withGlobals({ navigator: { clipboard: { writeText: async value => copied.push(value), readText: async () => 'pasted' } } }, async () => {
    await copyClipboard.run(ctx, ['#input']); await copyClipboard.run(ctx, ['#input', 'explicit']);
    await pasteClipboard.run(ctx, ['#input']);
    assert.deepEqual(copied, ['from-input', 'explicit']); assert.equal(el.value, 'pasted');
    globalThis.navigator.clipboard.writeText = async () => { throw new Error('denied'); };
    await assert.rejects(copyClipboard.run(ctx, ['#input', 'x']), /clipboard write failed: denied/);
  });
});
