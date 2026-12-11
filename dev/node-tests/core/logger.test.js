import test from 'node:test';
import assert from 'node:assert/strict';
import { logger } from '../../../src/core/logger.js';

test('logger reads configuration once and exposes a stable ready promise', async () => {
  const ready = logger.ready();
  assert.equal(await ready, undefined); assert.equal(logger.ready(), ready); assert.equal(logger.isLoading(), false);
});

test('logger filters levels and disables all console output outside dev mode', async () => {
  await logger.ready();
  const oldDev = logger.isDevMode(); const oldLevel = logger.getLevel();
  const names = ['debug', 'info', 'warn', 'error'];
  const originals = Object.fromEntries(names.map(name => [name, console[name]]));
  const calls = []; names.forEach(name => { console[name] = (...args) => calls.push([name, args]); });
  try {
    logger.setDevMode(true); logger.setLevel('warn');
    logger.debug('d'); logger.info('i'); logger.warn('w'); logger.error('e');
    assert.deepEqual(calls.map(([name]) => name), ['warn', 'error']);
    calls.length = 0; logger.setDevMode(false); logger.error('hidden'); assert.equal(calls.length, 0);
  } finally { names.forEach(name => console[name] = originals[name]); logger.setDevMode(oldDev); logger.setLevel(oldLevel); }
});

test('logger ignores unknown log levels', async () => {
  const old = logger.getLevel(); logger.setLevel('invalid'); assert.equal(logger.getLevel(), old);
});
