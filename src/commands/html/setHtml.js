// src/commands/html/setHtml.js
import { cleanHtml } from '../../core/sanitize.js';
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setHtml',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write', 'dom.unsafeHtml'],
  schema: ['selector', 'any', 'number?'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [selector, html, delay = 0]) { 
    const safeHtml = await cleanHtml(html);
    return eachWithDiag(
      ctx,
      selector,
      'setHtml',
      el => { el.innerHTML = safeHtml; },
      delay
    );
  },
};