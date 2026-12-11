import { createServer } from 'node:http';
import test from 'node:test';
import assert from 'node:assert/strict';
import ajax from '../../../src/commands/ajax/ajax.js';
import ajaxSuccess from '../../../src/commands/ajax/ajaxSuccess.js';
import ajaxError from '../../../src/commands/ajax/ajaxError.js';
import { createContext } from '../../../src/core/context.js';

async function withFetch(fetchImpl, fn) {
  const previousFetch = globalThis.fetch; const hadWindow = Object.hasOwn(globalThis, 'window'); const previousWindow = globalThis.window;
  globalThis.fetch = fetchImpl; globalThis.window = { location: { href: 'https://app.test/page', origin: 'https://app.test', protocol: 'https:' } };
  try { await fn(); } finally { globalThis.fetch = previousFetch; hadWindow ? globalThis.window = previousWindow : delete globalThis.window; }
}
function response({ data, type = 'application/json', ok = true, status = ok ? 200 : 400, statusText = ok ? 'OK' : 'Bad Request' }) {
  return { ok, status, statusText, headers: { get: name => name === 'content-type' ? type : null }, json: async () => data, text: async () => data, blob: async () => new Blob([String(data)]), formData: async () => data };
}

test('ajax adds nested GET params and stores parsed response metadata', async () => {
  await withFetch(async (url, options) => {
    assert.equal(options.method, 'GET'); assert.equal(options.credentials, 'same-origin');
    assert.equal(new URL(url).searchParams.get('filter[active]'), 'true');
    assert.equal(new URL(url).searchParams.get('page'), '2');
    return response({ data: { items: [1, 2] } });
  }, async () => {
    const ctx = createContext();
    const result = await ajax.resolve(ctx, ['https://app.test/items', 'GET', { filter: { active: true }, page: 2 }]);
    assert.deepEqual(result, { items: [1, 2] }); assert.equal(ctx.ok, true); assert.equal(ctx.statusCode, 200);
    assert.deepEqual(ctx.vars.response, result); assert.equal(ctx.vars.content_type, 'application/json');
  });
});

test('ajax serializes JSON bodies and respects custom headers', async () => {
  await withFetch(async (_url, options) => {
    assert.equal(options.method, 'POST'); assert.equal(options.body, JSON.stringify({ x: 1 }));
    assert.equal(options.headers['Content-Type'], 'application/json'); assert.equal(options.headers.Authorization, 'Bearer token');
    return response({ data: 'saved', type: 'text/plain' });
  }, async () => {
    const ctx = createContext();
    assert.equal(await ajax.resolve(ctx, ['/save', 'JSON', { x: 1 }, { Authorization: 'Bearer token' }]), 'saved');
    assert.equal(ctx.contentType, 'text/plain');
  });
});

test('ajax records unsuccessful HTTP responses without throwing', async () => {
  await withFetch(async () => response({ data: { error: 'invalid' }, ok: false, status: 422, statusText: 'Unprocessable' }), async () => {
    const ctx = createContext();
    const data = await ajax.resolve(ctx, ['/submit']);
    assert.deepEqual(data, { error: 'invalid' }); assert.equal(ctx.ok, false); assert.equal(ctx.statusCode, 422);
  });
});

test('ajax resets execution state and rethrows network failures', async () => {
  await withFetch(async () => { throw new TypeError('offline'); }, async () => {
    const ctx = createContext(); ctx.ok = true; ctx.response = 'old'; ctx.statusCode = 200;
    await assert.rejects(ajax.resolve(ctx, ['/offline']), /offline/);
    assert.equal(ctx.ok, false); assert.equal(ctx.response, null); assert.equal(ctx.statusCode, 0);
    assert.equal(ctx.vars.status_code, 0); assert.equal(ctx.contentType, '');
  });
});

test('ajaxSuccess and ajaxError run only the matching flow body and use fallback messages', async () => {
  const seen = []; const runBody = async body => seen.push(body[0]);
  const ctx = createContext(); ctx.pendingAjax = Promise.resolve(); ctx.ok = true;
  await ajaxSuccess.run(ctx, [['success']], { runBody }); assert.deepEqual(seen, ['success']); assert.equal(ctx.pendingAjax, null);
  ctx.pendingAjax = Promise.resolve(); ctx.ok = false; ctx.statusCode = 404; ctx.statusMessage = '';
  await ajaxError.run(ctx, [['error']], { runBody }); assert.equal(seen[1], 'error'); assert.match(ctx.statusMessage, /not found/i);
});


test('ajax performs a real JSON round trip through a local HTTP server', async () => {
  const requests = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    requests.push({ method: req.method, url: req.url, body, token: req.headers['x-test-token'] });
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ method: req.method, path: req.url, body: body ? JSON.parse(body) : null }));
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const hadWindow = Object.hasOwn(globalThis, 'window'); const oldWindow = globalThis.window;
  const address = server.address(); const origin = `http://127.0.0.1:${address.port}`;
  globalThis.window = { location: { href: `${origin}/page`, origin, protocol: 'http:' } };
  try {
    const getCtx = createContext();
    const getData = await ajax.resolve(getCtx, [`${origin}/items`, 'GET', { filter: { ready: true }, page: 3 }]);
    assert.equal(getData.path, '/items?filter%5Bready%5D=true&page=3');
    assert.equal(getCtx.ok, true); assert.equal(getCtx.statusCode, 200);

    const postCtx = createContext();
    const postData = await ajax.resolve(postCtx, [`${origin}/save`, 'POST', { title: 'local test' }, { 'X-Test-Token': 'present' }]);
    assert.deepEqual(postData.body, { title: 'local test' });
    assert.equal(postData.method, 'POST');
    assert.equal(requests[1].token, 'present');
    assert.equal(postCtx.vars.status_code, 200);
  } finally {
    hadWindow ? globalThis.window = oldWindow : delete globalThis.window;
    server.closeAllConnections?.();
    await new Promise(resolve => server.close(resolve));
  }
});
