import test from 'node:test';
import assert from 'node:assert/strict';
import showSpiner from '../../../src/commands/spinner/showSpiner.js';
import hideSpiner from '../../../src/commands/spinner/hideSpiner.js';

function fakeEl(tag) {
  const classes = new Set();
  const el = {
    tagName: String(tag || '').toUpperCase(),
    id: '',
    className: '',
    textContent: '',
    children: [],
    parentNode: null,
    animations: [],
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
    },
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    getBoundingClientRect() {
      return { left: 10, top: 20, width: 100, height: 40 };
    },
    remove() {
      if (!this.parentNode) return;
      const index = this.parentNode.children.indexOf(this);
      if (index >= 0) this.parentNode.children.splice(index, 1);
      this.parentNode = null;
    },
    animate(frames, options) {
      const anim = {
        frames,
        options,
        cancelled: false,
        cancel() { this.cancelled = true; },
      };
      this.animations.push(anim);
      return anim;
    },
  };
  return el;
}

async function withSpinnerDom(fn) {
  const names = ['document', 'window'];
  const old = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));

  const head = fakeEl('head');
  const body = fakeEl('body');
  const documentElement = fakeEl('html');
  const positions = new WeakMap();

  globalThis.document = {
    head,
    body,
    documentElement,
    cookie: '',
    createElement: tag => fakeEl(tag),
    getElementById: id => head.children.find(child => child.id === id) || null,
    querySelector: selector => (
      selector === '#qe-spinner-styles'
        ? head.children.find(child => child.id === 'qe-spinner-styles') || null
        : null
    ),
  };
  globalThis.window = {
    getComputedStyle: el => ({ position: positions.get(el) || 'static' }),
    addEventListener() {},
    removeEventListener() {},
  };

  try {
    await fn({ head, body, documentElement, positions });
  } finally {
    for (const [name, value] of Object.entries(old)) {
      value.own ? globalThis[name] = value.value : delete globalThis[name];
    }
  }
}

function contextWith(target) {
  return {
    dom: {
      query: selector => (selector === '#target' ? [target] : []),
    },
  };
}

test('showSpiner creates a centered ring spinner with CSS-only sizing and color', async () => withSpinnerDom(async ({ head, body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  await showSpiner.run(ctx, ['#target', 'ring', '2rem', 'red', 0]);

  assert.equal(target.children.length, 0);
  assert.equal(body.children.length, 1);
  const wrapper = body.children[0];
  assert.match(wrapper.className, /qe-spinner-layer/);
  assert.equal(wrapper.style, undefined);
  assert.equal(wrapper.children.length, 1);

  const ring = wrapper.children[0];
  assert.match(ring.className, /qe-spinner-ring/);
  assert.equal(ring.style, undefined);
  assert.equal(ring.animations.length, 1);
  assert.deepEqual(ring.animations[0].frames, [
    { transform: 'rotate(0deg)' },
    { transform: 'rotate(360deg)' },
  ]);
  assert.equal(ring.animations[0].options.iterations, Infinity);
  assert.equal(target.classList.contains('qe-spinner-host'), false);

  const styleEl = head.children.find(child => child.id === 'qe-spinner-styles');
  assert.ok(styleEl);
  assert.match(styleEl.textContent, /--qe-spinner-size: 2rem;/);
  assert.match(styleEl.textContent, /color: red;/);
  assert.match(styleEl.textContent, /left: 10px;/);
  assert.match(styleEl.textContent, /top: 20px;/);

  await hideSpiner.run(ctx, ['#target']);
}));

test('showSpiner defaults to ring and 1rem and inherits color when omitted', async () => withSpinnerDom(async ({ head, body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  await showSpiner.run(ctx, ['#target']);

  const ring = body.children[0].children[0];
  assert.match(ring.className, /qe-spinner-ring/);

  const styleEl = head.children.find(child => child.id === 'qe-spinner-styles');
  assert.match(styleEl.textContent, /--qe-spinner-size: 1rem;/);
  assert.doesNotMatch(styleEl.textContent, /\.qe-spinner-inst-\d+ \{[^}]*color:/);
}));

test('hideSpiner removes the spinner and restores the target class', async () => withSpinnerDom(async ({ body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  await showSpiner.run(ctx, ['#target']);
  const ring = body.children[0].children[0];
  await hideSpiner.run(ctx, ['#target']);

  assert.equal(target.children.length, 0);
  assert.equal(body.children.length, 0);
  assert.equal(target.classList.contains('qe-spinner-host'), false);
  assert.equal(ring.animations[0].cancelled, true);
}));

test('showSpiner supports the viewport target', async () => withSpinnerDom(async ({ body }) => {
  const ctx = { dom: { query: () => [] } };

  await showSpiner.run(ctx, ['viewport', 'ring', '1rem', 'blue', 0]);
  assert.equal(body.children.length, 1);
  assert.equal(body.children[0].className, 'qe-spinner-viewport');

  await hideSpiner.run(ctx, ['viewport']);
  assert.equal(body.children.length, 0);
}));

test('showSpiner ignores unknown presets and missing targets', async () => withSpinnerDom(async ({ body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  await showSpiner.run(ctx, ['#target', 'unknown']);
  assert.equal(body.children.length, 0);

  await showSpiner.run(ctx, ['#missing']);
  assert.equal(body.children.length, 0);
}));

test('showSpiner supports offsetX and offsetY', async () => withSpinnerDom(async ({ head, body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  await showSpiner.run(ctx, ['#target', 'ring', '1rem', 'blue', 5, -3, 0]);

  const ring = body.children[0].children[0];
  assert.match(ring.className, /qe-spinner-ring/);
  const styleEl = head.children.find(child => child.id === 'qe-spinner-styles');
  assert.match(styleEl.textContent, /margin-left: 5px;/);
  assert.match(styleEl.textContent, /margin-top: -3px;/);
}));

test('showSpiner treats the last argument as delay', async () => withSpinnerDom(async ({ body }) => {
  const target = fakeEl('div');
  const ctx = contextWith(target);

  const started = Date.now();
  await showSpiner.run(ctx, ['#target', 'ring', '1rem', 'blue', 0, 0, 30]);
  assert.ok(Date.now() - started >= 20);
  assert.equal(body.children.length, 1);
}));
