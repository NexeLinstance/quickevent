// src/core/diagnose.js
import { logger } from './logger.js';

// ─────────────────────────────────────────────────────────────
// Diagnostic capture
// ─────────────────────────────────────────────────────────────
const captureStack = [];

export function beginCapture() {
  const collector = [];
  captureStack.push(collector);
  return collector;
}

export function endCapture() {
  return captureStack.pop() ?? [];
}

export function isCapturing() {
  return captureStack.length > 0;
}
// ─────────────────────────────────────────────────────────────
// 
// ─────────────────────────────────────────────────────────────
export function captureDiag(level, source, message, data = null) {
  const collector = captureStack[captureStack.length - 1];
  if (!collector) return false;
  collector.push({ level, source, message, data: data ?? '' });
  return true;
}


export function diag(level, source, message, data = null) {
  if (!logger.isDevMode()) return;
  if (logger.isLoading && logger.isLoading()) return;

  // Buffered during an event run → printed inside the event group
  if (captureDiag(level, source, message, data)) return;

  const prefix = `[${source}]`;
  switch (level) {
    case 'debug': logger.debug(prefix, message, data ?? ''); break;
    case 'info':  logger.info(prefix, message, data ?? ''); break;
    case 'warn':  logger.warn(prefix, message, data ?? ''); break;
    case 'error': logger.error(prefix, message, data ?? ''); break;
  }
}


/**
 * Query elements with diagnostic logging.
 * Returns the elements array (same as ctx.dom.query).
 */
export function queryWithDiag(ctx, selector, commandName) {
  const els = ctx.dom.query(selector);
  
  if (els.length === 0) {
    diag('warn', commandName, `selector "${selector}" matched 0 elements`, {
      selector,
      hint: 'Check that the element exists in the DOM and the selector syntax is correct',
    });
  } else {
    diag('debug', commandName, `selector "${selector}" matched ${els.length} element(s)`);
  }

  return els;
}

/**
 * Warn about a missing attribute / value / key.
 */
export function warnMissing(commandName, what, context = null) {
  diag('warn', commandName, `${what} not found`, context);
}

/**
 * Log an attribute miss.
 */
export function attrMiss(commandName, selector, key, matchedCount) {
  diag('warn', commandName, `attribute "${key}" not found on matched element(s)`, {
    selector,
    key,
    matchedCount,
    hint: 'Check that the attribute exists (e.g., data-* attributes use dashed names)',
  });
}

/**
 * Truncate a value for logging (avoid huge payloads in console).
 */
export function truncateValue(v, max = 200) {
  if (v == null) return v;
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  if (s.length <= max) return s;
  return s.slice(0, max) + `…(${s.length - max} more chars)`;
}

/**
 * Format an element for logging: <tag#id.class1.class2>
 */
export function formatElement(el) {
  if (!el) return '<null>';
  const tag = (el.tagName || '').toLowerCase();
  const id = el.id ? `#${el.id}` : '';
  const cls = el.className && typeof el.className === 'string'
    ? '.' + el.className.split(/\s+/).filter(Boolean).join('.')
    : '';
  return `<${tag}${id}${cls}>`;
}


// ------------------------
// State helpers
// ------------------------
function setDialogState(dialog, state) {
  dialog.dataset.dialogState = state;
}

function getDialogState(dialog) {
  return dialog.dataset.dialogState || 'idle';
}

// ------------------------
// Fade animation
// ------------------------
function runFadeAnimation(dialog, targetOpacity, duration, onEnd) {
  const currentOpacity = parseFloat(window.getComputedStyle(dialog).opacity) || 0;

  if (dialog.__currentAnimation) {
    dialog.__currentAnimation.cancel();
    dialog.__currentAnimation = null;
  }

  const anim = dialog.animate([{ opacity: currentOpacity }, { opacity: targetOpacity }], {
    duration: duration,
    easing: 'ease-out',
    fill: 'forwards'
  });

  dialog.__currentAnimation = anim;

  anim.onfinish = () => {
    dialog.animate([{ opacity: targetOpacity }, { opacity: targetOpacity }], { duration: 0, fill: 'forwards' });
    anim.cancel();
    dialog.__currentAnimation = null;
    setDialogState(dialog, 'idle');
    if (onEnd) onEnd();
  };
}

function fadeOut(dialog, duration, onFinish) {
  setDialogState(dialog, 'hiding');

  runFadeAnimation(dialog, 0, duration, () => {
    dialog.getAnimations().forEach(a => a.cancel());
    if (dialog.open) dialog.close();
    if (onFinish) onFinish();
  });
}

// ------------------------
// Auto-hide cleanup
// ------------------------
function unbindAutoHide(dialog) {
  if (dialog.__autoHideListener) {
    window.removeEventListener('pointerdown', dialog.__autoHideListener, true);
    delete dialog.__autoHideListener;
  }
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'hideDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['selector', 'number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, _delay, duration = 150]) {
    const dialog = ctx.dom.query(selector)[0];

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!dialog) {
      diag('warn', 'hideDialog', `no element matched "${selector}"`);
      return;
    }

    // ------------------------
    // Guard: not open
    // ------------------------
    if (!dialog.open) {
      diag('debug', 'hideDialog', `"${selector}" is not open, ignored`);
      return;
    }

    const currentState = getDialogState(dialog);

    // ------------------------
    // Guard: already hiding
    // ------------------------
    if (currentState === 'hiding') {
      diag('debug', 'hideDialog', `"${selector}" is already hiding, ignored`);
      return;
    }

    diag('debug', 'hideDialog', `${formatElement(dialog)} state=${currentState}`);

    unbindAutoHide(dialog);
    fadeOut(dialog, duration, () => {});
  },
};


// ------------------------
// eachWithDiag: for effect commands
// ------------------------
export function eachWithDiag(ctx, selector, commandName, fn, delay = 0) {
  const els = ctx.dom.query(selector);
  if (!els.length) {
    diag('warn', commandName, `selector "${selector}" matched 0 elements`, {
      selector,
      hint: 'Check that the element exists in the DOM and the selector syntax is correct',
    });
    return Promise.resolve();
  }
  diag('debug', commandName, `applied to ${els.length} element(s)`);
  if (delay > 0) {
    return new Promise(resolve => {
      setTimeout(() => {
        els.forEach(fn);
        resolve();
      }, delay);
    });
  }
  els.forEach(fn);
  return Promise.resolve();
}