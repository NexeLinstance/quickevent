// src/commands/props/setProps.js
import { checkAttrName } from '../../core/attrGuard.js';
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// parseProps
// ------------------------
function parseProps(spec) {
  if (typeof spec !== 'string') return [];
  return spec.split(/\s+/).filter(Boolean);
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'setProps',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, spec, delay = 0]) {
    const props = parseProps(spec).map(checkAttrName);
    if (!props.length) return;
    
    return eachWithDiag(
      ctx,
      selector,
      'setProps',
      el => {
        for (const prop of props) {
          el.removeAttribute(prop);
        }
        for (const prop of props) {
          el.setAttribute(prop, '');
        }
      },
      delay
    );
  },
};