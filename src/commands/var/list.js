// src/commands/var/list.js
import { safeVarName } from '../../core/security.js';

export default {
  name: 'list',
  kind: 'effect',
  blocking: false,
  schema: ['string', 'array?'],
  run(ctx, [name, value = []]) {
    const n = safeVarName(name);
    ctx.vars[n] = Array.isArray(value) ? value : [];
  },
};