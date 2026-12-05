// src/commands/html/appendHtml.js
import { cleanHtml } from '../../core/sanitize.js';
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'appendHtml',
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
      'appendHtml',
      el => { el.insertAdjacentHTML('beforeend', safeHtml); },
      delay
    );
  },
};