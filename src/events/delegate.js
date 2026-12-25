// src/events/delegate.js
import { createContext } from '../core/context.js';
import { runEvent } from '../core/interpreter.js';
import { createError } from '../core/errors.js';
import { tickStates, getTickValue } from '../commands/tick/timer.js';
import { logger } from '../core/logger.js';


const BUBBLE_EVENTS = [
  'click',
  'dblclick',
  'keyup',
  'keydown',
  'change',
  'submit',
  'focusin',
];

const CAPTURE_EVENTS = [
  'mouseenter',
  'mouseleave',
];

export function attachEvents({ registry, reporter, rootSelector = null }) {
  const root = rootSelector ? document.querySelector(rootSelector) : document;
  if (!root) {
    logger.warn(`[QE] rootSelector "${rootSelector}" not found.`);
    return;
  }

  for (const type of BUBBLE_EVENTS) {
    root.addEventListener(type, e => handleEvent(e, type, { registry, reporter }));
  }

  for (const type of CAPTURE_EVENTS) {
    root.addEventListener(type, e => handleEvent(e, type, { registry, reporter }), true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => runLoadDom({ registry, reporter }));
  } else {
    queueMicrotask(() => runLoadDom({ registry, reporter }));
  }

  document.addEventListener('tick', e => handleEvent(e, 'tick', { registry, reporter }), true);
}

function handleEvent(e, type, { registry, reporter }) {
  const el = e.target instanceof Element ? e.target : e.target?.parentElement;
  if (!el) return;

  // For mouseenter / mouseleave, only fire if the target itself has the attribute
  if (type === 'mouseenter' || type === 'mouseleave') {
    if (!el.hasAttribute(type)) return;
  }

  const target = el.closest(`[${type}]`);
  if (!target) return;

  if (type === 'click' || type === 'dblclick' || type === 'submit') {
    e.preventDefault();
  }

  const raw = target.getAttribute(type);
  if (!raw) return;

  let effects;
  try {
    effects = JSON.parse(raw);
  } catch (err) {
    reporter.report(
      createError('E002', {
        attribute: type,
        cause: err,
        command: null,
        element: target,
      }),
      { element: target, attribute: type }
    );
    return;
  }

  // Only log once we know this is a real QuickEvent event


  const ctx = createContext({
    element: target,
    event: e,
    attribute: type,
    registry,
    reporter,
  });

  if (type === 'tick') {
    const state = tickStates.get(target);
    if (state) {
      ctx.vars.tick = getTickValue(state);
    }
  }

  runEvent(effects, ctx).catch(err => {
    reporter.report(err, { element: target, attribute: type });
  });
}

async function runLoadDom({ registry, reporter }) {
  const elements = document.querySelectorAll('[loadDom]');

  for (const el of elements) {
    const raw = el.getAttribute('loadDom');
    if (!raw) continue;

    let effects;
    try {
      effects = JSON.parse(raw);
    } catch (err) {
      reporter.report(
        createError('E002', {
          attribute: 'loadDom',
          cause: err,
          element: el,
        }),
        { element: el, attribute: 'loadDom' }
      );
      continue;
    }

   

    const ctx = createContext({
      element: el,
      attribute: 'loadDom',
      registry,
      reporter,
    });

    try {
      await runEvent(effects, ctx);
    } catch (err) {
      reporter.report(err, { element: el, attribute: 'loadDom' });
    }
  }
}
