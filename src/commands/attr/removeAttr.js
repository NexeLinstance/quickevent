// src/commands/attr/removeAttr.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'removeAttr',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, name, delay = 0]) {
    return eachWithDiag(
      ctx,
      selector,
      'removeAttr',
      el => { el.removeAttribute(name); },
      delay
    );
  },
};