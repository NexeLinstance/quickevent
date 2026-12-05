// src/commands/class/setClass.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setClass',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, className, delay = 0]) {
    return eachWithDiag(
      ctx,
      selector,
      'setClass',
      el => { el.className = className ?? ''; },
      delay
    );
  },
};