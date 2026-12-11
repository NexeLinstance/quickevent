// src/commands/text/appendText.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'appendText',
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
      'appendText',
      el => { el.insertAdjacentText('beforeend', text == null ? '' : String(text)); },
      delay
    );
  },
};