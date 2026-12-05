// src/commands/util/copyClipboard.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'copyClipboard',
  kind: 'effect',
  blocking: true,
  capabilities: ['clipboard.write'],
  schema: ['selector', 'any?'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [selector, value]) {
    let text = value;

    // ------------------------
    // If no value, read from element
    // ------------------------
    if (text == null || text === '') {
      const el = ctx.dom.query(selector)[0];
      if (!el) {
        diag('warn', 'copyClipboard', `no element matched "${selector}"`);
        return;
      }

      if ('value' in el && el.value != null) {
        text = el.value;
      } else {
        text = el.textContent ?? '';
      }
    }

    if (!text) {
      diag('warn', 'copyClipboard', 'nothing to copy (empty value)');
    }

    try {
      await navigator.clipboard.writeText(String(text));
      diag('debug', 'copyClipboard', `copied ${String(text).length} char(s)`);
    } catch (err) {
      diag('error', 'copyClipboard', `clipboard write failed: ${err.message}`);
      throw new Error(`clipboard write failed: ${err.message}`);
    }
  },
};