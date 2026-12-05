// src/commands/text/prependText.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'prependText',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'any', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, text, delay = 0]) {
    return eachWithDiag(
      ctx,
      selector,
      'prependText',
      el => { el.insertAdjacentText('afterbegin', text == null ? '' : String(text)); },
      delay
    );
  },
};