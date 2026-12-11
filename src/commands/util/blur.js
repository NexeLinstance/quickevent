// src/commands/util/blur.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'blur',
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
      diag('warn', 'blur', `no element matched "${selector}"`);
      return;
    }
    if (typeof el.blur === 'function') {
      el.blur();
    } else {
      diag('warn', 'blur', `element <${el.tagName?.toLowerCase()}> has no .blur()`, {
        element: `<${el.tagName?.toLowerCase()}>`,
      });
    }
  },
};