// src/commands/style/removeStyle.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'removeStyle',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, prop, delay = 0]) {
    return eachWithDiag(
      ctx,
      selector,
      'removeStyle',
      el => { el.style.removeProperty(prop); },
      delay
    );
  },
};