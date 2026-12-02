// src/commands/var/var.js
import { safeVarName } from '../../core/security.js';

export default {
  name: 'var',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'any'],
  run(ctx, [name, value]) {
    const n = safeVarName(name);
    ctx.vars[n] = value; 
  },
};