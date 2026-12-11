// src/commands/tick/setTick.js
import { tickStates, parseTime } from './timer.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setTick',
  kind: 'effect',
  schema: ['selector', 'any', 'string?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, time, mode = '++']) {
    if (mode !== '++' && mode !== '--') {
      diag('error', 'setTick', `mode must be "++" or "--", got "${mode}"`);
      throw new Error(`setTick: mode must be "++" or "--"`);
    }
    const totalMs = typeof time === 'number' ? time * 1000 : parseTime(time);

    const els = ctx.dom.query(selector);
    if (!els.length) {
      diag('warn', 'setTick', `no element matched "${selector}"`);
      return;
    }

    els.forEach(el => {
      if (tickStates.has(el)) {
        const state = tickStates.get(el);
        if (state.interval) clearInterval(state.interval);
      }
      tickStates.set(el, {
        duration: totalMs,
        direction: mode,
        currentMs: mode === '++' ? 0 : totalMs,
        startedAt: null,
        paused: true,
        interval: null
      });
    });

    diag('debug', 'setTick', `set timer on ${els.length} element(s)`, {
      duration: totalMs,
      mode,
    });
  },
};