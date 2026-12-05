// src/commands/class/removeClass.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'removeClass',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, className, delay = 0]) {
    if (!className) return;
    const classes = String(className).split(/\s+/).filter(Boolean);
    if (!classes.length) return;

    return eachWithDiag(
      ctx,
      selector,
      'removeClass',
      el => { for (const cls of classes) el.classList.remove(cls); },
      delay
    );
  },
};