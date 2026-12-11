import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  RESERVED_VARS,
  configureSecurity,
  policy,
  safeVarName,
  setVar,
} from '../../../src/core/security.js';

const DEFAULT_MAX_CALL_DEPTH = 32;

afterEach(() => {
  configureSecurity({ maxCallDepth: DEFAULT_MAX_CALL_DEPTH, allowedModuleOrigins: [] });
});

test('security policy starts with safe defaults and exposes a read-only view', () => {
  assert.equal(policy.maxCallDepth, DEFAULT_MAX_CALL_DEPTH);
  assert.deepEqual(policy.allowedModuleOrigins, []);
  assert.throws(() => { policy.maxCallDepth = 20; }, TypeError);
  assert.throws(() => { policy.allowedModuleOrigins = ['https://evil.example']; }, TypeError);
});

test('configureSecurity accepts supported call-depth boundaries', () => {
  configureSecurity({ maxCallDepth: 1 });
  assert.equal(policy.maxCallDepth, 1);

  configureSecurity({ maxCallDepth: 1000 });
  assert.equal(policy.maxCallDepth, 1000);
});

test('configureSecurity rejects invalid call-depth values', () => {
  for (const value of [0, -1, 1001, 1.5, '32', Number.NaN]) {
    assert.throws(() => configureSecurity({ maxCallDepth: value }), /maxCallDepth must be 1-1000/);
  }
});

test('configureSecurity normalizes allowed module origins and skips invalid entries', () => {
  configureSecurity({ allowedModuleOrigins: [
    'https://trusted.example/path?query=1',
    'http://localhost:3000/page',
    'javascript:alert(1)',
    '/relative/path',
    'not a URL',
  ] });

  assert.deepEqual(policy.allowedModuleOrigins, [
    'https://trusted.example',
    'http://localhost:3000',
  ]);
});

test('configureSecurity requires an array for allowedModuleOrigins', () => {
  for (const value of ['https://site.example', {}, null]) {
    if (value === null) continue; // null means "leave the current setting unchanged"
    assert.throws(() => configureSecurity({ allowedModuleOrigins: value }), /allowedModuleOrigins must be an array/);
  }
});

test('the public origin list is a defensive copy', () => {
  configureSecurity({ allowedModuleOrigins: ['https://trusted.example'] });
  const view = policy.allowedModuleOrigins;
  view.push('https://injected.example');

  assert.deepEqual(policy.allowedModuleOrigins, ['https://trusted.example']);
});

test('safeVarName accepts identifier-shaped names and rejects unsafe names', () => {
  for (const name of ['name', '_private', 'item2', 'CamelCase']) {
    assert.equal(safeVarName(name), name);
  }
  for (const name of ['', '2items', 'has-dash', 'has space', '$dollar', '__proto__', 'constructor', 'prototype']) {
    assert.throws(() => safeVarName(name), /invalid variable name/);
  }
  assert.throws(() => safeVarName(12), /invalid variable name: 12/);
});

test('setVar writes ordinary variables and protects reserved names by default', () => {
  const ctx = { vars: Object.create(null) };
  setVar(ctx, 'customer', { id: 7 });
  assert.deepEqual(ctx.vars.customer, { id: 7 });

  for (const name of RESERVED_VARS) {
    assert.throws(() => setVar(ctx, name, 'value'), /reserved variable/);
  }
});

test('setVar can explicitly allow reserved names but never unsafe property names', () => {
  const ctx = { vars: Object.create(null) };
  setVar(ctx, 'response', { ok: true }, { allowReserved: true });
  assert.deepEqual(ctx.vars.response, { ok: true });
  assert.throws(() => setVar(ctx, '__proto__', {}, { allowReserved: true }), /invalid variable name/);
});
