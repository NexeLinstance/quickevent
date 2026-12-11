// src/commands/flow/elif.js
import { buildCondition } from './if.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'elif',
  kind: 'flow',
  schema: ['any', 'array'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [conditions, body], { runBody }) {
    const frame = ctx.ifStack[ctx.ifStack.length - 1];
    if (!frame || !frame.active) {
      diag('error', 'elif', 'no active if/elif chain (missing if)');
      throw { code: 'E020' };
    }
    if (frame.ran) {
      diag('debug', 'elif', 'skipped (previous branch already ran)');
      return;
    }

    const ok = buildCondition(conditions, ctx);

    diag('debug', 'elif', `condition evaluated to ${ok}`, {
      conditions,
    });

    if (ok) {
      frame.ran = true;
      await runBody(body);
    }
  },
};