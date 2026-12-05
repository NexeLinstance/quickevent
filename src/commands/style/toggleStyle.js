// src/commands/style/toggleStyle.js
import { eachWithDiag, diag } from '../../core/diagnose.js';

// ------------------------
// parseOne
// ------------------------
function parseOne(style) {
  if (typeof style !== 'string') return null;
  const idx = style.indexOf(':');
  if (idx < 1) return { key: style.trim(), value: null };
  return {
    key: style.slice(0, idx).trim(),
    value: style.slice(idx + 1).trim(),
  };
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'toggleStyle',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, style, delay = 0]) {
    const parsed = parseOne(style);
    if (!parsed || !parsed.key) {
      diag('error', 'toggleStyle', `invalid style "${style}"`);
      return;
    }

    if (parsed.value == null) {
      diag('error', 'toggleStyle', `value is required (e.g. "color:red"), got "${style}"`);
      throw new Error(
        `toggleStyle: value is required (e.g. "color:red"), got "${style}"`
      );
    }

    return eachWithDiag(
      ctx,
      selector,
      'toggleStyle',
      el => {
        const current = el.style.getPropertyValue(parsed.key);
        if (current) {
          el.style.removeProperty(parsed.key);
        } else {
          el.style.setProperty(parsed.key, parsed.value);
        }
      },
      delay
    );
  },
};