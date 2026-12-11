// src/commands/util/focus.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'focus',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.focus'],
  schema: ['selector'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector]) {
    const el = ctx.dom.query(selector)[0];
    if (!el) {
      diag('warn', 'focus', `no element matched "${selector}"`);
      return;
    }
    if (typeof el.focus === 'function') {
      el.focus();
    } else {
      diag('warn', 'focus', `element <${el.tagName?.toLowerCase()}> has no .focus()`, {
        element: `<${el.tagName?.toLowerCase()}>`,
      });
    }
  },
};