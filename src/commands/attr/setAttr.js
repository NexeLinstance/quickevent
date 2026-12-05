// src/commands/attr/setAttr.js
import { checkAttrName, checkAttrValue } from '../../core/attrGuard.js';
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setAttr',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'any', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, name, value, delay = 0]) {
    const n = checkAttrName(name);
    const v = checkAttrValue(n, value);
    return eachWithDiag(
      ctx,
      selector,
      'setAttr',
      el => { el.setAttribute(n, v); },
      delay
    );
  },
};