// src/commands/var/dict.js
import { safeVarName } from '../../core/security.js';

export default {
  name: 'dict',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'object?'],
  run(ctx, [name, value = {}]) {
    const n = safeVarName(name);
    ctx.vars[n] = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  },
};