// src/commands/util/debounce.js

// Store debounce timers per element
const debounceTimers = new WeakMap();

export default {
  name: 'debounce',
  kind: 'flow',
  blocking: true,
  schema: ['number'],
  async run(ctx, [ms]) {
    // If there's an existing timer for this element, cancel it
    if (ctx.element) {
      const existingTimer = debounceTimers.get(ctx.element);
      if (existingTimer) {
        clearTimeout(existingTimer);
        debounceTimers.delete(ctx.element);
      }
    }

    // Create a promise that resolves after `ms` milliseconds
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (ctx.element) {
          debounceTimers.delete(ctx.element);
        }
        resolve();
      }, ms);

      // Store the timer so it can be cancelled by the next event
      if (ctx.element) {
        debounceTimers.set(ctx.element, timer);
      }
    });
  },
};