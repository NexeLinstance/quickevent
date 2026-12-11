import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext } from '../../../src/core/context.js';
import setCookie from '../../../src/commands/cookie/setCookie.js';
import getCookie from '../../../src/commands/cookie/getCookie.js';
import removeCookie from '../../../src/commands/cookie/removeCookie.js';

async function withBrowser(protocol, fn) {
  const keys = ['document', 'window'];
  const saved = Object.fromEntries(keys.map(k => [k, { own: Object.hasOwn(globalThis, k), value: globalThis[k] }]));
  const writes = [];
  let cookie = '';
  globalThis.document = { get cookie() { return cookie; }, set cookie(value) { writes.push(value); cookie = value; } };
  globalThis.window = { location: { protocol } };
  try { await fn({ writes, setCookieHeader(value) { cookie = value; } }); }
  finally { for (const k of keys) saved[k].own ? globalThis[k] = saved[k].value : delete globalThis[k]; }
}

test('setCookie encodes names and values and builds secure SameSite options', async () => {
  await withBrowser('https:', async ({ writes }) => {
    setCookie.run(createContext(), ['a b', 'hello world', { max_age: 60, path: '/app', samesite: 'strict' }]);
    assert.equal(writes.length, 1);
    assert.match(writes[0], /^a%20b=hello%20world; Max-Age=60; Path=\/app; Secure; SameSite=Strict$/);
  });
});

test('setCookie validates options and forces Secure for SameSite=None', async () => {
  await withBrowser('http:', async ({ writes }) => {
    setCookie.run(createContext(), ['session', 'x', { samesite: 'none', partitioned: true }]);
    assert.match(writes[0], /Secure; SameSite=None; Partitioned$/);
    assert.throws(() => setCookie.run(createContext(), ['a', 'b', { samesite: 'invalid' }]), /invalid samesite/);
    assert.throws(() => setCookie.run(createContext(), ['a', 'b', { path: '/bad path' }]), /invalid path/);
    assert.throws(() => setCookie.run(createContext(), ['a', 'b', { expires: 'not-a-date' }]), /invalid expires/);
  });
});

test('getCookie decodes values, supports aliases and handles missing keys', async () => {
  await withBrowser('https:', async ({ setCookieHeader }) => {
    setCookieHeader('name=Mahziar%20Test; flag=true');
    const ctx = createContext();
    assert.equal(await getCookie.resolve(ctx, ['name', 'person']), 'Mahziar Test');
    assert.equal(ctx.vars.person, 'Mahziar Test');
    assert.equal(await getCookie.resolve(ctx, ['missing']), '');
  });
});

test('removeCookie expires one cookie and validates path/domain tokens', async () => {
  await withBrowser('https:', async ({ writes }) => {
    removeCookie.run(createContext(), ['session', { path: '/secure', domain: 'example.test' }]);
    assert.match(writes[0], /^session=; Expires=.*; Max-Age=0; Path=\/secure; Domain=example\.test; Secure; SameSite=Lax$/);
    assert.throws(() => removeCookie.run(createContext(), ['session', { path: '/bad path' }]), /invalid path/);
    assert.throws(() => removeCookie.run(createContext(), ['session', { domain: 'bad domain' }]), /invalid domain/);
  });
});
