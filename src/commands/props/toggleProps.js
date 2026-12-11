// src/commands/props/toggleProps.js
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
  name: 'toggleProps',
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
      'toggleProps',
      el => {
        for (const name of props) {
          if (el.hasAttribute(name)) el.removeAttribute(name);
          else el.setAttribute(name, '');
        }
      },
      delay
    );
  },
};