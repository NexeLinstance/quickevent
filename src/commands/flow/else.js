// src/commands/flow/else.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'else',
  kind: 'flow',
  schema: ['array'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [body], { runBody }) {
    const frame = ctx.ifStack[ctx.ifStack.length - 1];
    if (!frame || !frame.active) {
      diag('error', 'else', 'no active if/elif chain (missing if)');
      throw { code: 'E021' };
    }

    if (frame.ran) {
      diag('debug', 'else', 'skipped (previous branch already ran)');
      frame.active = false;
      return;
    }

    diag('debug', 'else', 'executing else branch');
    await runBody(body);
    frame.active = false;
  },
};