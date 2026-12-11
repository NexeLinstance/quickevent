import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureWrapper, animateCollapse } from '../../../src/commands/collapse/helper.js';

let wrapperToCreate = null;
function fakeDetails(open = false) {
  const summary = { nodeType: 1, tagName: 'SUMMARY', getAttribute: () => null };
  const content = { nodeType: 1, tagName: 'P' };
  const classes = new Set(open ? ['qe-collapse-open'] : []);
  const wrapper = {
    className: 'qe-collapse-wrapper', style: {}, childNodes: [], height: 40, animations: [],
    appendChild(node) { this.childNodes.push(node); },
    getAnimations() { return this.animations; },
    getBoundingClientRect() { return { height: this.height }; },
    animate(frames, options) { const animation = { frames, options, cancelled: false, cancel() { this.cancelled = true; } }; this.animations.push(animation); return animation; },
  };
  wrapperToCreate = wrapper;
  const details = {
    tagName: 'DETAILS', open, childNodes: [summary, content], wrapper,
    classList: { contains: name => classes.has(name), add: name => classes.add(name), remove: name => classes.delete(name) },
    querySelector(selector) { return selector.includes('qe-collapse-wrapper') ? this.createdWrapper ?? null : selector === 'summary' ? summary : null; },
    appendChild(node) { this.createdWrapper = node; this.childNodes.push(node); },
  };
  return { details, wrapper, summary, content, classes };
}

async function withDocument(fn) {
  const had = Object.hasOwn(globalThis, 'document'); const previous = globalThis.document;
  globalThis.document = { cookie: '', createElement: () => wrapperToCreate, querySelectorAll: () => [] };
  try { await fn(); } finally { had ? globalThis.document = previous : delete globalThis.document; }
}

test('ensureWrapper moves non-summary children once and preserves the summary', async () => withDocument(() => {
  const { details, wrapper, summary, content } = fakeDetails();
  const result = ensureWrapper(details);
  assert.equal(result, wrapper); assert.equal(details.childNodes.at(-1), wrapper);
  assert.deepEqual(wrapper.childNodes, [content]); assert.equal(details.childNodes[0], summary);
  assert.equal(ensureWrapper(details), wrapper);
}));

test('animateCollapse opens/closes and finishes lifecycle callbacks', async () => withDocument(() => {
  const opened = fakeDetails(false);
  animateCollapse(opened.details, 'open', 120);
  assert.equal(opened.details.open, true); assert.equal(opened.classes.has('qe-collapse-open'), true);
  assert.deepEqual(opened.wrapper.animations[0].frames, [{ height: '0px' }, { height: '40px' }]);
  opened.wrapper.animations[0].onfinish();
  assert.equal(opened.details._qeAnimating, false); assert.equal(opened.wrapper.style.height, '');

  const closed = fakeDetails(true);
  animateCollapse(closed.details, 'toggle', 80);
  assert.equal(closed.classes.has('qe-collapse-open'), false);
  closed.wrapper.animations[0].onfinish();
  assert.equal(closed.details.open, false); assert.equal(closed.details._qeAnimating, false);
}));

test('animateCollapse ignores repeated or already-satisfied operations', async () => withDocument(() => {
  const opened = fakeDetails(true);
  animateCollapse(opened.details, 'open', 10); assert.equal(opened.wrapper.animations.length, 0);
  opened.details._qeAnimating = true;
  animateCollapse(opened.details, 'close', 10); assert.equal(opened.wrapper.animations.length, 0);
}));
