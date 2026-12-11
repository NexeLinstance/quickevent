// src/commands/util/pasteClipboard.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'pasteClipboard',
  kind: 'effect',
  blocking: true,
  capabilities: ['clipboard.read'],
  schema: ['selector'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [selector]) {
    let text;
    try {
      text = await navigator.clipboard.readText();
    } catch (err) {
      diag('error', 'pasteClipboard', `clipboard read failed: ${err.message}`);
      throw new Error(`clipboard read failed: ${err.message}`);
    }

    const els = ctx.dom.query(selector);
    if (!els.length) {
      diag('warn', 'pasteClipboard', `no element matched "${selector}"`);
      return;
    }

    els.forEach(el => { el.value = text; });
    diag('debug', 'pasteClipboard', `pasted ${text.length} char(s) into ${els.length} element(s)`);
  },
};