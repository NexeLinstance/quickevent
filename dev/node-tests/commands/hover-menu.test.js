import test from 'node:test';
import assert from 'node:assert/strict';
import showDialog from '../../../src/commands/dialog/showDialog.js';
import hideDialog from '../../../src/commands/dialog/hideDialog.js';
import { cancelGrace } from '../../../src/commands/dialog/hoverMenuHelper.js';
import { createContext } from '../../../src/core/context.js';

class FakeElement {
  constructor() { this.children = []; this.parentElement = null; this.tagName = 'DIV'; }
  contains(target) {
    if (target === this) return true;
    return this.children.some(child => child.contains?.(target));
  }
  closest(selector) {
    const tag = selector.toUpperCase();
    let el = this;
    while (el) {
      if (el.tagName === tag) return el;
      el = el.parentElement ?? null;
    }
    return null;
  }
  getBoundingClientRect() { return { top: 0, left: 0, width: 100, height: 20 }; }
}

class FakeDialog extends FakeElement {
  constructor() {
    super();
    this.tagName = 'DIALOG';
    this.open = false;
    this.dataset = {};
    this.style = {};
    this.animations = [];
    this.listeners = new Map();
    this.offsetWidth = 100;
    this.offsetHeight = 50;
  }
  animate(frames, options) {
    const anim = { frames, options, cancel() { this.cancelled = true; }, pause() {} };
    this.animations.push(anim);
    return anim;
  }
  getAnimations() { return this.animations; }
  show() { this.open = true; }
  close() { this.open = false; }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  removeEventListener(type, handler) { if (this.listeners.get(type) === handler) this.listeners.delete(type); }
  getAttribute() { return null; }
}

class FakeTrigger extends FakeElement {
  constructor(attrs = {}) { super(); this.attrs = attrs; }
  getAttribute(name) { return this.attrs[name] ?? null; }
}

async function withBrowser(fn) {
  const names = ['HTMLDialogElement', 'Element', 'window', 'document', 'getComputedStyle'];
  const old = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));
  globalThis.HTMLDialogElement = FakeDialog;
  globalThis.Element = FakeElement;
  globalThis.window = {
    innerWidth: 800, innerHeight: 600, scrollX: 0, scrollY: 0,
    getComputedStyle: () => ({ opacity: '1' }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {},
  };
  globalThis.getComputedStyle = () => ({ opacity: '1' });
  globalThis.document = {
    cookie: '',
    documentElement: { scrollWidth: 800, scrollHeight: 600 },
    querySelector: () => null, querySelectorAll: () => [],
  };
  try { await fn(); } finally { for (const [name, value] of Object.entries(old)) value.own ? globalThis[name] = value.value : delete globalThis[name]; }
}

function setup(attrs = { submenu: '#panel' }) {
  const panel = new FakeDialog();
  const trigger = new FakeTrigger(attrs);
  const ctx = createContext({ element: trigger, event: { type: 'mouseenter' } });
  ctx.dom.query = selector => {
    if (selector instanceof FakeElement) return [selector];
    return selector === '#panel' ? [panel] : [];
  };
  return { panel, trigger, ctx };
}

function ctxFor(element, panels) {
  const ctx = createContext({ element, event: { type: 'mouseenter' } });
  ctx.dom.query = selector => {
    if (selector instanceof FakeElement) return [selector];
    return panels[selector] ? [panels[selector]] : [];
  };
  return ctx;
}

const tick = ms => new Promise(resolve => setTimeout(resolve, ms));

test('showDialog still opens normally and binds hover containment when submenu is set', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup();
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  assert.equal(panel.open, true);
  assert.equal(panel.dataset.dialogState, 'showing');
  assert.equal(panel.__hoverMenuBound, true);
}));

test('hideDialog defers closing while the pointer moves into the submenu panel', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup();
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  ctx.event = { type: 'mouseleave', relatedTarget: panel };
  hideDialog.run(ctx, ['#panel', 0, 10]);
  await tick(20);
  assert.equal(panel.dataset.dialogState, 'showing');
  assert.equal(panel.open, true);
}));

test('hideDialog closes after the grace period when the pointer leaves', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup({ submenu: '#panel', 'submenu-delay': '5' });
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  ctx.event = { type: 'mouseleave', relatedTarget: new FakeElement() };
  hideDialog.run(ctx, ['#panel', 0, 10]);
  assert.notEqual(panel.dataset.dialogState, 'hiding');
  await tick(20);
  assert.equal(panel.dataset.dialogState, 'hiding');
}));

test('hideDialog closes immediately when the trigger has no submenu attribute', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup({});
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  ctx.event = { type: 'mouseleave', relatedTarget: new FakeElement() };
  hideDialog.run(ctx, ['#panel', 0, 10]);
  assert.equal(panel.dataset.dialogState, 'hiding');
}));

test('hideDialog uses the default grace when submenu-delay is absent', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup();
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  ctx.event = { type: 'mouseleave', relatedTarget: new FakeElement() };
  hideDialog.run(ctx, ['#panel', 0, 10]);
  await tick(30);
  // With the default 700ms grace it must still be open after 30ms.
  assert.equal(panel.dataset.dialogState, 'showing');
  cancelGrace(trigger);
}));

test('showDialog does not re-run when the dialog is already open', () => withBrowser(async () => {
  const { panel, trigger, ctx } = setup();
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  const animations = panel.animations.length;
  const state = panel.dataset.dialogState;
  showDialog.run(ctx, [['#panel', 'center-top', 0, 5, false], [trigger, 'center-bottom'], 0, 20]);
  assert.equal(panel.dataset.dialogState, state);
  assert.equal(panel.animations.length, animations);
}));

test('entering a child submenu keeps the parent dialog open', () => withBrowser(async () => {
  const d1 = new FakeDialog();
  const d2 = new FakeDialog();
  const button = new FakeTrigger({ submenu: '#D1', 'submenu__delay': '5' });
  const h1 = new FakeTrigger({ submenu: '#D2', 'submenu__delay': '5' });
  h1.parentElement = d1;
  d1.children.push(h1);
  const panels = { '#D1': d1, '#D2': d2 };

  showDialog.run(ctxFor(button, panels), [['#D1', 'center-top', 0, 5, false], [button, 'center-bottom'], 0, 20]);
  showDialog.run(ctxFor(h1, panels), [['#D2', 'center-top', 0, 5, false], [h1, 'center-bottom'], 0, 20]);

  assert.equal(d2.__parentPanel, d1);

  // Leave D1 toward D2, then enter D2: the parent's grace must be cancelled.
  d1.listeners.get('mouseleave')({ relatedTarget: d2 });
  d2.listeners.get('mouseenter')();
  await tick(20);

  assert.equal(d1.dataset.dialogState, 'showing');
  assert.equal(d1.open, true);
  assert.equal(d2.dataset.dialogState, 'showing');
}));
