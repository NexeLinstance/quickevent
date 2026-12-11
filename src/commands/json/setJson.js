// src/commands/json/setJson.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setJson',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'any'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, name, data]) {
    const key = `data-json-${name}`;
    const jsonString = JSON.stringify(data);

    return eachWithDiag(
      ctx,
      selector,
      'setJson',
      el => { el.setAttribute(key, jsonString); },
      0
    );
  },
};