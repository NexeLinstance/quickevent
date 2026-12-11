// src/commands/collapse/hideCollapse.js
import { animateCollapse, ensureWrapper } from './helper.js';
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'hideCollapse',
  kind: 'effect',
  capabilities: ['dom.write', 'dom.animate'],
  schema: ['selector', 'number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, delay = 0, duration = 300]) {
    const els = ctx.dom.query(selector);
    if (!els.length) {
      diag('warn', 'hideCollapse', `no element matched "${selector}"`);
      return;
    }

    let matched = 0;
    els.forEach(el => {
      const details = el.tagName === 'DETAILS' ? el : el.closest('details');
      if (details) {
        matched++;
        ensureWrapper(details);
        setTimeout(() => animateCollapse(details, 'close', duration), delay);
      } else {
        diag('warn', 'hideCollapse', `element ${formatElement(el)} is not inside a <details>`);
      }
    });

    if (matched === 0) {
      diag('warn', 'hideCollapse', `no <details> found among ${els.length} matched element(s)`);
    }
  },
};