import test from 'node:test';
import assert from 'node:assert/strict';
import { beginCapture, endCapture, isCapturing, captureDiag, diag, queryWithDiag, attrMiss, warnMissing, truncateValue, formatElement } from '../../../src/core/diagnose.js';
import { logger } from '../../../src/core/logger.js';

test('diagnostic capture buffers nested diagnostics and returns records', async () => {
  await logger.ready();
  const wasDev = logger.isDevMode(); logger.setDevMode(true);
  try {
    const records = beginCapture(); assert.equal(isCapturing(), true);
    diag('warn', 'test', 'warning', { field: 1 }); captureDiag('error', 'test', 'failure');
    assert.equal(endCapture(), records); assert.equal(isCapturing(), false);
    assert.deepEqual(records.map(x => [x.level, x.source, x.message]), [['warn', 'test', 'warning'], ['error', 'test', 'failure']]);
  } finally { if (isCapturing()) endCapture(); logger.setDevMode(wasDev); }
});

test('queryWithDiag, attrMiss and warnMissing safely capture diagnostic context', async () => {
  await logger.ready();
  const wasDev = logger.isDevMode(); logger.setDevMode(true);
  try {
    const records = beginCapture(); const ctx = { dom: { query: selector => selector === '.found' ? [{ id: 'x' }] : [] } };
    assert.equal(queryWithDiag(ctx, '.none', 'lookup').length, 0);
    assert.equal(queryWithDiag(ctx, '.found', 'lookup').length, 1);
    attrMiss('getAttr', '.found', 'title', 1); warnMissing('source', 'value');
    endCapture();
    assert.equal(records.length, 4); assert.match(records[0].message, /matched 0/); assert.equal(records[2].data.key, 'title');
  } finally { if (isCapturing()) endCapture(); logger.setDevMode(wasDev); }
});

test('formatElement and truncateValue produce bounded readable summaries', () => {
  assert.equal(formatElement(null), '<null>');
  assert.equal(formatElement({ tagName: 'BUTTON', id: 'go', className: 'primary wide' }), '<button#go.primary.wide>');
  assert.equal(truncateValue('short'), 'short'); assert.equal(truncateValue('abcdefgh', 4), 'abcd…(4 more chars)');
});

test('diag routes supported levels, suppresses unknown levels, and respects loading state', async () => {
  await logger.ready();
  const dev = logger.isDevMode(); const methods = ['debug', 'info', 'warn', 'error'];
  const originals = Object.fromEntries(methods.map(name => [name, logger[name]])); const oldLoading = logger.isLoading; const calls = [];
  try {
    logger.setDevMode(true);
    methods.forEach(name => { logger[name] = (...args) => calls.push([name, args]); });
    diag('debug', 'unit', 'd'); diag('info', 'unit', 'i'); diag('warn', 'unit', 'w'); diag('error', 'unit', 'e'); diag('trace', 'unit', 'ignored');
    assert.deepEqual(calls.map(([name]) => name), methods);
    assert.deepEqual(calls[2][1], ['[unit]', 'w', '']);
    logger.isLoading = () => true; diag('error', 'unit', 'loading');
    assert.equal(calls.length, 4);
  } finally {
    methods.forEach(name => logger[name] = originals[name]); logger.isLoading = oldLoading; logger.setDevMode(dev);
  }
});

test('eachWithDiag applies immediately, applies after delay, and resolves empty selections', async () => {
  const { eachWithDiag } = await import('../../../src/core/diagnose.js');
  const first = { value: 0 }, second = { value: 0 }; const ctx = { dom: { query: selector => selector === '.items' ? [first, second] : [] } };
  eachWithDiag(ctx, '.items', 'effect', el => el.value++);
  assert.deepEqual([first.value, second.value], [1, 1]);
  const started = Date.now(); await eachWithDiag(ctx, '.items', 'effect', el => el.value++, 5);
  assert.deepEqual([first.value, second.value], [2, 2]); assert.ok(Date.now() - started >= 4);
  await assert.doesNotReject(eachWithDiag(ctx, '.missing', 'effect', () => assert.fail('must not run')));
});
