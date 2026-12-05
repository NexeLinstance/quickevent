// src/commands/collapse/collapse.js
import { animateCollapse, ensureWrapper } from './helper.js';
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'collapse',
  kind: 'effect',
  capabilities: ['dom.write', 'dom.animate'],
  schema: ['number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [delay = 0, duration = 300]) {
    const target = ctx.element;
    const details = target.tagName === 'DETAILS' ? target : target.closest('details');

    // ------------------------
    // Guard: not a details
    // ------------------------
    if (!details) {
      diag('warn', 'collapse', `element ${formatElement(target)} is not inside a <details>`, {
        element: formatElement(target),
      });
      return;
    }

    ensureWrapper(details);

    setTimeout(() => {
      animateCollapse(details, 'toggle', duration);
    }, delay);
  },
};