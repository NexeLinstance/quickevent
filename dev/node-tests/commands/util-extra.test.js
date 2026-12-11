import test from 'node:test';
import assert from 'node:assert/strict';
import reload from '../../../src/commands/util/reload.js';
import log from '../../../src/commands/util/log.js';
import { logger } from '../../../src/core/logger.js';

test('reload delegates to the current page location', () => {
  const had = Object.hasOwn(globalThis, 'location'); const previous = globalThis.location; const calls = [];
  globalThis.location = { reload: () => calls.push('reload') };
  try { reload.run(); assert.deepEqual(calls, ['reload']); }
  finally { had ? globalThis.location = previous : delete globalThis.location; }
});

test('log forwards its value to the debug logger', () => {
  const previous = logger.debug; const calls = [];
  logger.debug = (...args) => calls.push(args);
  try { log.run({}, ['value']); assert.deepEqual(calls, [['[log]', 'value']]); }
  finally { logger.debug = previous; }
});
