import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CODES,
  QEError,
  createError,
  nearMatch,
  normalizeError,
} from '../../../src/core/errors.js';

test('error registry has a usable phase, message and hint for every code', () => {
  assert.ok(Object.keys(CODES).length > 0);

  for (const [code, descriptor] of Object.entries(CODES)) {
    const error = createError(code, {
      name: 'example',
      attribute: 'click',
      expr: 'x +',
      position: 2,
      index: 0,
      expected: 'string',
      got: 'number',
      detail: 'test detail',
      capability: 'dom.read',
      url: '/test',
      cause: new Error('test cause'),
    });

    assert.equal(error.code, code);
    assert.equal(error.phase, descriptor.phase);
    assert.ok(error.message.length > 0, `${code} should have a message`);
    assert.ok(error.hint, `${code} should have a hint`);
  }
});

test('createError formats known codes and defaults severity to error', () => {
  const error = createError('E001', { name: 'clik', suggestion: 'click' });

  assert.ok(error instanceof QEError);
  assert.equal(error.message, 'Unknown command "clik".');
  assert.equal(error.hint, 'Did you mean "click"?');
  assert.equal(error.severity, 'error');
});

test('createError preserves supplied context and custom severity', () => {
  const element = { id: 'submit' };
  const event = { type: 'click' };
  const cause = new Error('network down');
  const error = createError('E050', {
    name: 'ajax',
    cause,
    command: { name: 'ajax', index: 2 },
    element,
    attribute: 'click',
    event,
    severity: 'warning',
  });

  assert.match(error.message, /Command "ajax" failed: network down/);
  assert.equal(error.cause, cause);
  assert.equal(error.command.index, 2);
  assert.equal(error.element, element);
  assert.equal(error.attribute, 'click');
  assert.equal(error.event, event);
  assert.equal(error.severity, 'warning');
});

test('unknown codes return a QEError with an unknown phase', () => {
  const error = createError('E999');

  assert.equal(error.code, 'E999');
  assert.equal(error.phase, 'unknown');
  assert.equal(error.message, 'Unknown error code: E999');
  assert.equal(error.hint, null);
});

test('toJSON returns safe serializable execution context', () => {
  const error = createError('E050', {
    name: 'save',
    cause: new Error('failed'),
    command: { name: 'save', index: 1, args: ['secret'] },
    element: {
      tagName: 'BUTTON',
      id: 'submit',
      classList: ['primary', 'wide'],
    },
    attribute: 'click',
    event: 'click',
  });

  assert.deepEqual(error.toJSON(), {
    code: 'E050',
    phase: 'execute',
    severity: 'error',
    message: 'Command "save" failed: failed.',
    hint: 'Check the command arguments and the target element.',
    command: { name: 'save', index: 1 },
    element: { tag: 'button', id: 'submit', classes: ['primary', 'wide'] },
    attribute: 'click',
    event: 'click',
    cause: { message: 'failed', stack: error.cause.stack },
    timestamp: error.timestamp,
  });
});

test('normalizeError wraps native errors and includes command context', () => {
  const cause = new TypeError('bad argument');
  const context = {
    command: { name: 'setValue', index: 3 },
    attribute: 'click',
  };
  const error = normalizeError(cause, context);

  assert.ok(error instanceof QEError);
  assert.equal(error.code, 'E050');
  assert.equal(error.phase, 'execute');
  assert.equal(error.message, 'Command "setValue" failed: bad argument.');
  assert.equal(error.cause, cause);
  assert.equal(error.command, context.command);
  assert.equal(error.attribute, 'click');
});

test('normalizeError enriches a QEError in place without overwriting existing context', () => {
  const originalCommand = { name: 'if', index: 0 };
  const error = createError('E020', { command: originalCommand });
  const normalized = normalizeError(error, {
    command: { name: 'outer', index: 4 },
    attribute: 'click',
  });

  assert.equal(normalized, error);
  assert.equal(normalized.command, originalCommand);
  assert.equal(normalized.attribute, 'click');
});

test('normalizeError preserves compact coded errors and parser positions', () => {
  const flowError = normalizeError({ code: 'E021' }, {
    command: { name: 'else', index: 2 },
  });
  const parseError = normalizeError({ code: 'E004', pos: 7 });

  assert.equal(flowError.code, 'E021');
  assert.equal(flowError.phase, 'flow');
  assert.equal(flowError.command.name, 'else');
  assert.match(flowError.message, /without a preceding/);
  assert.equal(parseError.code, 'E004');
  assert.equal(parseError.message, 'Unexpected token in expression at position 7.');
});

test('nearMatch suggests close names without case sensitivity', () => {
  assert.equal(nearMatch('clik', ['getText', 'click', 'ajax']), 'click');
  assert.equal(nearMatch('GETTXET', ['getText', 'getValue']), 'getText');
  assert.equal(nearMatch('unrelated', ['click', 'ajax']), null);
  assert.equal(nearMatch('', ['click']), null);
  assert.equal(nearMatch('click', []), null);
});
