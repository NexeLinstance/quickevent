// src/commands/var/list.js
import { safeVarName } from '../../core/security.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'list',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'array?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [name, value = []]) {
    const n = safeVarName(name);
    ctx.vars[n] = Array.isArray(value) ? value : [];
    diag('debug', 'list', `defined "${n}"`, {
      length: ctx.vars[n].length,
    });
  },
};