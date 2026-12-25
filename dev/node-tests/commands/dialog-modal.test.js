import test from 'node:test';
import assert from 'node:assert/strict';
import showDialog from '../../../src/commands/dialog/showDialog.js';
import hideDialog from '../../../src/commands/dialog/hideDialog.js';
import toggleDialog from '../../../src/commands/dialog/toggleDialog.js';
import showModal from '../../../src/commands/modal/showModal.js';
import hideModal from '../../../src/commands/modal/hideModal.js';
import { createContext } from '../../../src/core/context.js';

class FakeDialog {
  constructor() { this.open = false; this.dataset = {}; this.style = {}; this.animations = []; this.listeners = new Map(); this.offsetWidth = 100; this.offsetHeight = 50; this.attributes = new Map(); this.focusCalls = []; this.autofocusChild = null; }
  animate(frames, options) { const anim = { frames, options, finished: Promise.resolve(), cancel() { this.cancelled = true; }, pause() {} }; this.animations.push(anim); return anim; }
  getAnimations() { return this.animations; }
  show() { this.open = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  focus(options) { this.focusCalls.push(options); }
  querySelector(selector) { return selector === '[autofocus]' ? this.autofocusChild : null; }
  hasAttribute(name) { return this.attributes.has(name); }
  setAttribute(name, value) { this.attributes.set(name, value); }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  removeEventListener(type, handler) { if (this.listeners.get(type) === handler) this.listeners.delete(type); }
  getAttribute() { return null; }
  contains(target) { return target === this; }
}

async function withBrowser(fn) {
  const names = ['HTMLDialogElement', 'Element', 'window', 'document', 'getComputedStyle'];
  const old = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));
  globalThis.HTMLDialogElement = FakeDialog;
  globalThis.Element = class Element {};
  globalThis.window = { location: { href: 'https://app.test/', origin: 'https://app.test', protocol: 'https:' }, innerWidth: 800, innerHeight: 600, scrollX: 0, scrollY: 0, scrollTo() {}, getComputedStyle: () => ({ opacity: '1' }), addEventListener() {}, removeEventListener() {} };
  globalThis.getComputedStyle = () => ({ opacity: '1' });
  globalThis.document = { cookie: '', documentElement: { scrollWidth: 800, scrollHeight: 600 }, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({}) };
  try { await fn(); } finally { for (const [name, value] of Object.entries(old)) value.own ? globalThis[name] = value.value : delete globalThis[name]; }
}

function contextWith(dialog) { const ctx = createContext(); ctx.dom.query = () => [dialog]; return ctx; }

test('showDialog opens, positions and updates its transition state', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  showDialog.run(ctx, [['#dialog', 'center-center', 5, -3, false], ['viewport', 'center-center'], 0, 20]);
  assert.equal(dialog.open, true); assert.equal(dialog.dataset.dialogState, 'showing');
  assert.match(dialog.style.transform, /translate/);
  const fade = dialog.__currentAnimation; fade.onfinish();
  assert.equal(dialog.dataset.dialogState, 'idle'); assert.equal(dialog.__currentAnimation, null);
}));

test('hideDialog fades an open dialog and closes it on animation finish', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); dialog.open = true; const ctx = contextWith(dialog);
  hideDialog.run(ctx, ['#dialog', 0, 10]);
  assert.equal(dialog.dataset.dialogState, 'hiding');
  const fade = dialog.__currentAnimation; fade.onfinish();
  assert.equal(dialog.open, false); assert.equal(dialog.dataset.dialogState, 'idle');
}));

test('showModal and hideModal manage modal state and event bindings', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  showModal.run(ctx, ['#modal', { backgroundColor: 'navy' }, true, 0, 10, 'none']);
  assert.equal(dialog.open, true); assert.equal(dialog.dataset.modalState, 'opening');
  assert.equal(dialog.attributes.get('tabindex'), '-1');
  assert.deepEqual(dialog.focusCalls, [{ preventScroll: true }]);
  assert.equal(typeof dialog.__qeClickHandler, 'function'); assert.equal(typeof dialog.__qeCancelHandler, 'function');
  await Promise.resolve(); await Promise.resolve();
  assert.equal(dialog.dataset.modalState, 'open'); assert.equal(dialog._qeAnimating, false);
  hideModal.run(ctx, ['#modal', 0, 0, 'none']);
  assert.equal(dialog.open, false); assert.equal(dialog.dataset.modalState, 'idle');
  assert.equal(dialog.__qeClickHandler, undefined); assert.equal(dialog.__qeCancelHandler, undefined);
}));

test('showModal keeps an explicit autofocus target', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); dialog.autofocusChild = {};
  const ctx = contextWith(dialog);
  showModal.run(ctx, ['#modal', {}, true, 0, 10, 'none']);
  assert.equal(dialog.attributes.has('tabindex'), false);
  assert.deepEqual(dialog.focusCalls, []);
}));

test('showModal rejects missing target and ignores non-dialog elements', async () => withBrowser(async () => {
  const ctx = createContext(); ctx.dom.query = () => [];
  assert.throws(() => showModal.run(ctx, ['#missing']), /not found/);
  ctx.dom.query = () => [{ tagName: 'DIV' }];
  showModal.run(ctx, ['#div']);
}));

test('modal close helper handles guards, immediate close, unknown presets and animated close', async () => withBrowser(async () => {
  const { closeModal, getState } = await import('../../../src/commands/modal/modalHelper.js');
  const invalid = { tagName: 'DIV' };
  assert.doesNotThrow(() => closeModal(invalid));
  const closed = new FakeDialog(); closeModal(closed); assert.equal(closed.open, false);

  const immediate = new FakeDialog(); immediate.open = true;
  closeModal(immediate, 0, 0, 'unknown');
  assert.equal(immediate.open, false); assert.equal(getState(immediate), 'idle'); assert.equal(immediate._qeAnimating, false);

  const animated = new FakeDialog(); animated.open = true;
  closeModal(animated, 0, 25, 'zoom');
  assert.equal(getState(animated), 'closing'); assert.equal(animated._qeAnimating, true);
  await Promise.resolve(); await Promise.resolve();
  assert.equal(animated.open, false); assert.equal(getState(animated), 'idle'); assert.equal(animated._qeAnimating, false);
}));

test('showDialog safely ignores missing, non-dialog and already-showing targets', async () => withBrowser(async () => {
  const ctx = createContext(); ctx.dom.query = () => [];
  assert.doesNotThrow(() => showDialog.run(ctx, [['#missing'], ['viewport', 'center-center']]));
  ctx.dom.query = () => [{ tagName: 'DIV' }];
  assert.doesNotThrow(() => showDialog.run(ctx, [['#not-dialog'], ['viewport', 'center-center']]));
  const dialog = new FakeDialog(); dialog.dataset.dialogState = 'showing'; ctx.dom.query = () => [dialog];
  showDialog.run(ctx, [['#dialog', 'center-center'], ['viewport', 'center-center']]);
  assert.equal(dialog.animations.length, 0);
}));

test('showDialog preserves configured delay and skips an already-open dialog', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  showDialog.run(ctx, [['#dialog', 'center-center', 0, 0, false], ['viewport', 'center-center'], 17, 40]);
  assert.equal(dialog.__currentAnimation.options.delay, 17);
  assert.equal(dialog.__currentAnimation.options.duration, 40);
  dialog.__currentAnimation.onfinish();

  showDialog.run(ctx, [['#dialog', 'center-center', 0, 0, false], ['viewport', 'center-center'], 23, 60]);
  assert.equal(dialog.__currentAnimation, null);
  assert.equal(dialog.open, true);

  hideDialog.run(ctx, ['#dialog', 0, 150]);
  dialog.__currentAnimation.onfinish();
  assert.equal(dialog.open, false);

  showDialog.run(ctx, [['#dialog', 'center-center', 0, 0, false], ['viewport', 'center-center'], 23, 60]);
  assert.equal(dialog.open, true);
  assert.equal(dialog.dataset.dialogState, 'showing');
  assert.equal(dialog.__currentAnimation.options.delay, 23);
  assert.equal(dialog.__currentAnimation.options.duration, 60);
}));

test('hideDialog keeps its fade options separate from show delay options', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); dialog.open = true; const ctx = contextWith(dialog);
  hideDialog.run(ctx, ['#dialog', 99, 35]);
  assert.equal(dialog.__currentAnimation.options.duration, 35);
  assert.equal(Object.hasOwn(dialog.__currentAnimation.options, 'delay'), false);
}));

test('showDialog auto-hide keeps inside clicks and closes on outside pointer events', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog); const registered = [];
  const add = window.addEventListener; const remove = window.removeEventListener;
  window.addEventListener = (type, handler, capture) => registered.push({ type, handler, capture });
  window.removeEventListener = (type, handler, capture) => {
    const index = registered.findIndex(item => item.type === type && item.handler === handler && item.capture === capture);
    if (index >= 0) registered.splice(index, 1);
  };
  try {
    showDialog.run(ctx, [['#dialog', 'center-center', 0, 0, true], ['viewport', 'center-center'], 0, 25]);
    await new Promise(resolve => setTimeout(resolve, 15));
    assert.equal(registered.length, 1);
    registered[0].handler({ target: dialog });
    assert.equal(dialog.dataset.dialogState, 'showing');
    registered[0].handler({ target: {} });
    assert.equal(dialog.dataset.dialogState, 'hiding');
    assert.equal(dialog.__autoHideListener, undefined);
    assert.equal(registered.length, 0);
  } finally { window.addEventListener = add; window.removeEventListener = remove; }
}));

test('showDialog applies defaults when only the dialog selector is given', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 700, top: 300, width: 80, height: 30 });
  ctx.element = anchor;

  showDialog.run(ctx, [['#dialog']]);
  await new Promise(resolve => setTimeout(resolve, 15));

  assert.equal(dialog.open, true);
  assert.equal(dialog.__currentAnimation.options.delay, 0);
  assert.equal(dialog.__currentAnimation.options.duration, 500);
  assert.equal(typeof dialog.__autoHideListener, 'function');
  assert.match(dialog.style.transform, /596px/);
  assert.match(dialog.style.transform, /290px/);
}));

test('showDialog flips to the opposite side when it would overflow the viewport', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 720, top: 560, width: 60, height: 30 });
  ctx.element = anchor;

  showDialog.run(ctx, [['#dialog', 'start-start', 4, 0, false], [anchor, 'center-end']]);

  assert.match(dialog.style.transform, /646px/);
  assert.match(dialog.style.transform, /510px/);
}));

test('showDialog keeps the primary side when there is enough room', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 100, top: 100, width: 50, height: 20 });
  ctx.element = anchor;

  showDialog.run(ctx, [['#dialog', 'start-center', 4, 0, false], [anchor, 'end-center']]);

  assert.match(dialog.style.transform, /154px/);
  assert.match(dialog.style.transform, /85px/);
}));

test('showDialog flips a left-side placement to the right without overlapping the anchor', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 100, top: 100, width: 50, height: 20 });
  ctx.element = anchor;

  showDialog.run(ctx, [['#dialog', 'end-center', 4, 0, false], [anchor, 'start-center']]);

  assert.match(dialog.style.transform, /154px/);
  assert.match(dialog.style.transform, /85px/);
}));

test('toggleDialog opens a closed dialog and closes an open one', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);

  toggleDialog.run(ctx, [['#dialog', 'center-center', 0, 0, false], ['viewport', 'center-center'], 0, 10]);
  assert.equal(dialog.open, true);
  dialog.__currentAnimation.onfinish();

  toggleDialog.run(ctx, [['#dialog', 'center-center', 0, 0, false], ['viewport', 'center-center'], 0, 10]);
  assert.equal(dialog.dataset.dialogState, 'hiding');
  dialog.__currentAnimation.onfinish();
  assert.equal(dialog.open, false);
}));

test('showDialog positions element-anchored dialogs in document coordinates without a scroll listener', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 700, top: 300, width: 80, height: 30 });
  ctx.element = anchor;
  window.scrollX = 0;
  window.scrollY = 50;

  const listeners = new Map();
  const add = window.addEventListener;
  window.addEventListener = (type, handler) => { listeners.set(type, handler); };

  try {
    showDialog.run(ctx, [['#dialog', 'start-center', 4, 0, false], [anchor, 'end-center'], 0, 10]);
    assert.match(dialog.style.transform, /596px/);
    assert.match(dialog.style.transform, /340px/);
    assert.equal(listeners.has('scroll'), false);
    assert.equal(listeners.has('resize'), true);
  } finally {
    window.addEventListener = add;
  }
}));

test('showDialog lets an element-anchored dialog scroll away with its anchor', async () => withBrowser(async () => {
  const dialog = new FakeDialog(); const ctx = contextWith(dialog);
  const anchor = new globalThis.Element();
  anchor.getBoundingClientRect = () => ({ left: 100, top: -100, width: 50, height: 30 });
  ctx.element = anchor;

  showDialog.run(ctx, [['#dialog', 'start-start', 0, 0, false], [anchor, 'end-end']]);

  assert.match(dialog.style.transform, /-70px/);
  assert.doesNotMatch(dialog.style.transform, /8px/);
}));
