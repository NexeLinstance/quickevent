// src/commands/value/setValue.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setValue',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'any', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, value, delay = 0]) {
    return eachWithDiag(
      ctx,
      selector,
      'setValue',
      el => { el.value = value == null ? '' : value; },
      delay
    );
  },
};