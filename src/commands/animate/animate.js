// src/commands/animate/animate.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'animate',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.animate'],
  schema: ['selector', 'object', 'number?', 'number?', 'string?'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [selector, css, delay = 0, duration = 300, ease = 'ease']) {
    const els = ctx.dom.query(selector);
    if (!els.length) {
      diag('warn', 'animate', `selector "${selector}" matched 0 elements`);
      return;
    }
    if (!css || typeof css !== 'object') {
      diag('warn', 'animate', `css must be an object, got ${typeof css}`);
      return;
    }

    const promises = els.map(el => {
      const anim = el.animate(
        [{}, css],
        {
          delay: Number(delay) || 0,
          duration: Number(duration) || 300,
          easing: ease || 'ease',
          fill: 'forwards',
        }
      );
      return anim.finished.catch(() => {});
    });

    await Promise.all(promises);
  },
};