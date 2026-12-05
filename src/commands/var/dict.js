// src/commands/var/dict.js
import { safeVarName } from '../../core/security.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'dict',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'object?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [name, value = {}]) {
    const n = safeVarName(name);
    ctx.vars[n] = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    diag('debug', 'dict', `defined "${n}"`, {
      keys: Object.keys(ctx.vars[n]),
    });
  },
};