import test from 'node:test';
import assert from 'node:assert/strict';
import { Reporter, memorySink, consoleSink } from '../../../src/core/reporter.js';
import { createError } from '../../../src/core/errors.js';
import { logger } from '../../../src/core/logger.js';

 test('Reporter normalizes errors and deduplicates equivalent events within its window', () => {
  const seen = []; const reporter = new Reporter({ sinks: [error => seen.push(error)], dedupWindow: 10000 });
  reporter.report(new Error('failure'), { command: { name: 'save', index: 1 } });
  reporter.report(new Error('failure'), { command: { name: 'save', index: 1 } });
  assert.equal(seen.length, 1); assert.ok(seen[0].code); assert.equal(seen[0].command.name, 'save');
});

test('Reporter isolates failing sinks and clear resets deduplication state', () => {
  const seen = []; const reporter = new Reporter({ dedupWindow: 10000, sinks: [() => { throw Error('sink'); }, error => seen.push(error)] });
  reporter.report(createError('E001', { name: 'missing' })); reporter.clear(); reporter.report(createError('E001', { name: 'missing' }));
  assert.equal(seen.length, 2); assert.equal(reporter._seen.size, 1);
});

test('memorySink stores reports on window and consoleSink honors production mode', async () => {
  const had = Object.hasOwn(globalThis, 'window'); const previous = globalThis.window; const dev = logger.isDevMode();
  globalThis.window = {}; logger.setDevMode(false);
  try {
    const error = createError('E001', { name: 'x' }); memorySink(error);
    assert.deepEqual(globalThis.window.__QE_ERRORS__, [error]);
    const old = console.error; let calls = 0; console.error = () => calls++;
    try { consoleSink(error); } finally { console.error = old; }
    assert.equal(calls, 0);
  } finally { logger.setDevMode(dev); had ? globalThis.window = previous : delete globalThis.window; }
});

test('Reporter expires old deduplication keys during cleanup', () => {
  const originalNow = Date.now; let now = 1000; Date.now = () => now;
  const seen = []; const reporter = new Reporter({ sinks: [err => seen.push(err)], dedupWindow: 10, maxSeen: 1 });
  try {
    reporter.report(createError('E001', { name: 'first' }));
    now = 1020; reporter._cleanup(); assert.equal(reporter._seen.size, 0);
    reporter.report(createError('E002', { name: 'second' }));
    reporter.report(createError('E003', { name: 'third' }));
    assert.equal(reporter._seen.size, 2); assert.equal(seen.length, 3);
  } finally { Date.now = originalNow; }
});

test('consoleSink formats context and buffers errors during diagnostic capture', async () => {
  const { beginCapture, endCapture } = await import('../../../src/core/diagnose.js');
  await logger.ready(); const wasDev = logger.isDevMode(); logger.setDevMode(true);
  const oldError = logger.error, oldInfo = logger.info, calls = [];
  logger.error = (...args) => calls.push(['error', ...args]); logger.info = (...args) => calls.push(['info', ...args]);
  const error = createError('E001', { command: { name: 'save', index: 2 }, element: { tagName: 'BUTTON', id: 'save' }, attribute: 'data-qe', cause: new Error('root') });
  try {
    consoleSink(error);
    assert.equal(calls[0][0], 'error'); assert.match(calls[0][1], /E001/);
    assert.ok(calls.some(row => row[0] === 'info' && /save/.test(row[1])));
    const captured = beginCapture(); consoleSink(error); const entries = endCapture(); assert.equal(entries.length, 1); assert.equal(entries[0].level, 'error'); assert.equal(entries[0].source, `[QE ${error.code}] ${error.phase}`); assert.equal(entries[0].message, error.message); assert.equal(entries[0].data.command, 'save (index 2)');
  } finally { logger.error = oldError; logger.info = oldInfo; logger.setDevMode(wasDev); }
});
