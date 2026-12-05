// src/commands/var/var.js
import { safeVarName } from '../../core/security.js';
import { diag, truncateValue } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'var',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'any'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [name, value]) {
    const n = safeVarName(name);
    ctx.vars[n] = value;
    diag('debug', 'var', `defined "${n}"`, {
      value: truncateValue(value),
    });
  },
};