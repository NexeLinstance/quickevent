// src/commands/text/setText.js
import { eachWithDiag } from '../../core/diagnose.js';
import { clearSpinnerForHost } from '../spinner/spinnerHelper.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setText',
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
      'setText',
      el => {
        clearSpinnerForHost(el);
        el.textContent = text == null ? '' : String(text);
      },
      delay
    );
  },
};
