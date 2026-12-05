// src/commands/html/prependHtmlTrust.js
import { eachWithDiag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'prependHtmlTrust',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write', 'dom.unsafeHtml'],
  schema: ['selector', 'any', 'number?'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [selector, html, delay = 0]) {
    const rawHtml = html == null ? '' : String(html);
    return eachWithDiag(
      ctx,
      selector,
      'prependHtmlTrust',
      el => { el.insertAdjacentHTML('afterbegin', rawHtml); },
      delay
    );
  },
};