import test from 'node:test';
import assert from 'node:assert/strict';
import collapse from '../../../src/commands/collapse/collapse.js';
import showCollapse from '../../../src/commands/collapse/showCollapse.js';
import hideCollapse from '../../../src/commands/collapse/hideCollapse.js';
import toggleCollapse from '../../../src/commands/collapse/toggleCollapse.js';
import { createContext } from '../../../src/core/context.js';

function makeDetails(open = false) {
  const summary = { nodeType: 1, tagName: 'SUMMARY', getAttribute: () => null };
  const content = { nodeType: 1, tagName: 'P' };
  const classes = new Set(open ? ['qe-collapse-open'] : []);
  const wrapper = {
    className: 'qe-collapse-wrapper', style: {}, childNodes: [], animations: [],
    appendChild(node) { this.childNodes.push(node); },
    getAnimations() { return this.animations; },
    getBoundingClientRect() { return { height: 20 }; },
    animate(frames, options) { const animation = { frames, options, cancel() {}, onfinish: null }; this.animations.push(animation); return animation; },
  };
  const details = {
    tagName: 'DETAILS', open, childNodes: [summary, content], createdWrapper: wrapper,
    classList: { contains: name => classes.has(name), add: name => classes.add(name), remove: name => classes.delete(name) },
    querySelector(selector) { return selector.includes('qe-collapse-wrapper') ? this.createdWrapper : selector === 'summary' ? summary : null; },
    appendChild(node) { this.createdWrapper = node; this.childNodes.push(node); },
  };
  return { details, wrapper, classes, summary, content };
}

async function withDocument(fn) {
  const had = Object.hasOwn(globalThis, 'document'); const previous = globalThis.document;
  globalThis.document = { cookie: '', createElement: () => ({ className: '', style: {}, childNodes: [], appendChild(node) { this.childNodes.push(node); } }) };
  try { await fn(); } finally { had ? globalThis.document = previous : delete globalThis.document; }
}

const tick = () => new Promise(resolve => setTimeout(resolve, 5));

test('collapse command toggles its element and accepts a descendant target', async () => withDocument(async () => {
  const { details, wrapper, classes } = makeDetails(false);
  collapse.run(createContext({ element: { tagName: 'BUTTON', closest: () => details } }), [0, 45]);
  await tick();
  assert.equal(details.open, true); assert.equal(classes.has('qe-collapse-open'), true);
  assert.equal(wrapper.animations[0].options.duration, 45);
  const unmatched = { tagName: 'DIV', closest: () => null };
  assert.doesNotThrow(() => collapse.run(createContext({ element: unmatched }), [0, 0]));
}));

test('show, hide and toggle collapse commands resolve details from selected elements', async () => withDocument(async () => {
  const opened = makeDetails(false); const closed = makeDetails(true); const toggled = makeDetails(false);
  const ctx = createContext();
  ctx.dom.query = selector => ({ '#open': [opened.details], '#close': [{ tagName: 'SPAN', closest: () => closed.details }], '#toggle': [toggled.details] }[selector] ?? []);
  showCollapse.run(ctx, ['#open', 0, 30]); hideCollapse.run(ctx, ['#close', 0, 30]); toggleCollapse.run(ctx, ['#toggle', 0, 30]);
  await tick();
  assert.equal(opened.details.open, true); assert.equal(opened.wrapper.animations.length, 1);
  assert.equal(closed.classes.has('qe-collapse-open'), false); assert.equal(closed.wrapper.animations.length, 1);
  assert.equal(toggled.classes.has('qe-collapse-open'), true); assert.equal(toggled.wrapper.animations.length, 1);
  assert.doesNotThrow(() => showCollapse.run(ctx, ['#missing']));
}));
