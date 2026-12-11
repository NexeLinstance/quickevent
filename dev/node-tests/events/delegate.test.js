import test from 'node:test';
import assert from 'node:assert/strict';
import { attachEvents } from '../../../src/events/delegate.js';
import { Registry } from '../../../src/core/registry.js';

async function setup({ readyState = 'loading', loadElements = [] } = {}) {
  const previous = Object.fromEntries(['Element', 'document'].map(k => [k, { own: Object.hasOwn(globalThis, k), value: globalThis[k] }]));
  class FakeElement {
    constructor(attrs = {}) { this.attrs = new Map(Object.entries(attrs)); this.parentElement = null; this.tagName = 'BUTTON'; }
    hasAttribute(name) { return this.attrs.has(name); }
    getAttribute(name) { return this.attrs.get(name) ?? null; }
    closest(selector) { const name = selector.slice(1, -1); return this.hasAttribute(name) ? this : null; }
  }
  globalThis.Element = FakeElement;
  const listeners = new Map();
  const rootListeners = new Map();
  const root = { addEventListener(type, handler, capture) { rootListeners.set(`${type}:${Boolean(capture)}`, handler); } };
  const document = {
    cookie: '', readyState, listeners,
    addEventListener(type, handler, capture) { listeners.set(`${type}:${Boolean(capture)}`, handler); },
    querySelectorAll(selector) { return selector === '[loadDom]' ? loadElements : []; },
    querySelector(selector) { return selector === '.root' ? root : null; },
  };
  globalThis.document = document;
  const seen = []; const reports = [];
  const registry = new Registry([{ name: 'record', kind: 'effect', run(ctx) { seen.push({ element: ctx.element, attribute: ctx.attribute }); } }]);
  const reporter = { report: (...args) => reports.push(args) };
  attachEvents({ registry, reporter, rootSelector: '.root' });
  return {
    FakeElement, seen, reports, rootListeners, document,
    async restore() { for (const [k, v] of Object.entries(previous)) v.own ? globalThis[k] = v.value : delete globalThis[k]; },
  };
}

function event(target) { return { target, prevented: false, preventDefault() { this.prevented = true; } }; }

 test('delegated click finds the closest attribute, prevents default and runs commands', async () => {
  const env = await setup();
  try {
    const el = new env.FakeElement({ click: JSON.stringify([['record']]) });
    const e = event(el); env.rootListeners.get('click:false')(e);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(e.prevented, true); assert.equal(env.seen.length, 1); assert.equal(env.seen[0].element, el); assert.equal(env.seen[0].attribute, 'click');
  } finally { await env.restore(); }
});

test('delegation reports malformed JSON and ignores elements without an event attribute', async () => {
  const env = await setup();
  try {
    const invalid = new env.FakeElement({ click: '{broken' });
    const e = event(invalid); env.rootListeners.get('click:false')(e);
    assert.equal(e.prevented, true); assert.equal(env.reports.length, 1); assert.equal(env.reports[0][0].code, 'E002');
    const empty = new env.FakeElement(); env.rootListeners.get('click:false')(event(empty));
    assert.equal(env.reports.length, 1); assert.equal(env.seen.length, 0);
  } finally { await env.restore(); }
});

test('mouseenter requires an attribute on the event target before delegation', async () => {
  const env = await setup();
  try {
    const parent = new env.FakeElement({ mouseenter: JSON.stringify([['record']]) });
    const child = new env.FakeElement(); child.parentElement = parent;
    env.rootListeners.get('mouseenter:true')(event(child));
    assert.equal(env.seen.length, 0);
    env.rootListeners.get('mouseenter:true')(event(parent));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(env.seen.length, 1);
  } finally { await env.restore(); }
});

test('attachEvents runs valid loadDom effects after document readiness', async () => {
  const loadEl = { getAttribute: name => name === 'loadDom' ? JSON.stringify([['record']]) : null };
  const env = await setup({ readyState: 'complete', loadElements: [loadEl] });
  try {
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(env.seen.length, 1); assert.equal(env.seen[0].element, loadEl); assert.equal(env.seen[0].attribute, 'loadDom');
  } finally { await env.restore(); }
});
