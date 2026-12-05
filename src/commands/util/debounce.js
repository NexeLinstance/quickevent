// src/commands/util/debounce.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Timer store
// ------------------------
const debounceTimers = new WeakMap();

// ------------------------
// Command
// ------------------------
export default {
  name: 'debounce',
  kind: 'flow',
  blocking: true,
  schema: ['number'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [ms]) {
    if (ctx.element) {
      const existingTimer = debounceTimers.get(ctx.element);
      if (existingTimer) {
        clearTimeout(existingTimer);
        debounceTimers.delete(ctx.element);
        diag('debug', 'debounce', `cancelled previous timer on <${ctx.element.tagName?.toLowerCase()}>`);
      }
    }

    diag('debug', 'debounce', `waiting ${ms}ms`);

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (ctx.element) {
          debounceTimers.delete(ctx.element);
        }
        diag('debug', 'debounce', 'timer fired');
        resolve();
      }, ms);

      if (ctx.element) {
        debounceTimers.set(ctx.element, timer);
      }
    });
  },
};