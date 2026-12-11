import test from 'node:test';
import assert from 'node:assert/strict';
import ajax from '../../../src/commands/ajax/ajax.js';
import { createContext } from '../../../src/core/context.js';

function response(data) {
  return { ok: true, status: 200, statusText: 'OK', headers: { get: () => 'application/json' }, json: async () => data };
}

async function withBrowser(fetchImpl, fn) {
  const names = ['fetch', 'window', 'document', 'DOMParser'];
  const previous = Object.fromEntries(names.map(name => [name, { own: Object.hasOwn(globalThis, name), value: globalThis[name] }]));
  const appended = [];
  const attrNode = values => ({ getAttribute: name => values[name] ?? null, hasAttribute: name => Object.hasOwn(values, name) });
  const parsed = {
    meta: [attrNode({ name: 'description', content: 'QuickEvent' })],
    links: [attrNode({ href: '/style.css', rel: 'stylesheet' }), attrNode({ href: 'https://external.test/style.css', rel: 'stylesheet' }), attrNode({ href: '/connect', rel: 'preconnect' })],
    scripts: [attrNode({ src: '/app.js', defer: '' }), attrNode({ src: 'https://external.test/app.js' })],
  };
  globalThis.fetch = fetchImpl;
  globalThis.window = { location: { href: 'https://app.test/page', origin: 'https://app.test', protocol: 'https:' } };
  globalThis.DOMParser = class { parseFromString() { return { querySelectorAll: selector => selector === 'meta' ? parsed.meta : selector === 'link[href]' ? parsed.links : parsed.scripts }; } };
  globalThis.document = {
    cookie: '',
    head: { querySelectorAll: () => [], appendChild: node => appended.push(node) },
    createElement: tag => ({ tag, setAttribute(name, value) { this[name] = value; } }),
  };
  try { await fn(appended); }
  finally { for (const [name, old] of Object.entries(previous)) old.own ? globalThis[name] = old.value : delete globalThis[name]; }
}

test('ajax header resources allow only safe same-origin assets and supported link rels', async () => {
  await withBrowser(async () => response({ QE_links_header: '<head>server header</head>' }), async appended => {
    const ctx = createContext();
    await ajax.resolve(ctx, ['/page']);
    assert.deepEqual(appended.map(node => node.tag), ['meta', 'link', 'script']);
    assert.equal(appended[1].href, '/style.css');
    assert.equal(appended[2].src, '/app.js');
    assert.equal(appended[2].defer, true);
  });
});

test('ajax header resource injection deduplicates already-present head entries', async () => {
  await withBrowser(async () => response({ QE_links_header: '<head>server header</head>' }), async appended => {
    // Existing resources are exposed through the document head lookup during parsing.
    document.head.querySelectorAll = selector => selector === 'link[href], script[src]'
      ? [{ getAttribute: name => name === 'href' ? '/style.css' : null }]
      : selector === 'meta[name], meta[property], meta[http-equiv]'
        ? [{ getAttribute: name => name === 'name' ? 'description' : name === 'content' ? 'QuickEvent' : null }]
        : [];
    const ctx = createContext(); await ajax.resolve(ctx, ['/page']);
    assert.deepEqual(appended.map(node => node.tag), ['script']);
  });
});
