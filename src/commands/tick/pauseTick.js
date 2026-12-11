// src/commands/tick/pauseTick.js
import { tickStates } from './timer.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'pauseTick',
  kind: 'effect',
  schema: ['selector'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector]) {
    const els = ctx.dom.query(selector);
    if (!els.length) {
      diag('warn', 'pauseTick', `no element matched "${selector}"`);
      return;
    }

    els.forEach(el => {
      const state = tickStates.get(el);
      if (!state) {
        diag('error', 'pauseTick', `no timer set on "${selector}"`);
        throw new Error(`pauseTick: no timer set on "${selector}"`);
      }
      if (state.paused) return;

      const elapsed = performance.now() - state.startedAt;
      state.currentMs = state.direction === '++'
        ? Math.min(elapsed, state.duration)
        : Math.max(state.duration - elapsed, 0);
      
      state.paused = true;
      state.startedAt = null;
      if (state.interval) { clearInterval(state.interval); state.interval = null; }
    });

    diag('debug', 'pauseTick', `paused on ${els.length} element(s)`);
  },
};