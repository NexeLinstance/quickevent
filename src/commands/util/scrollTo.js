// src/commands/util/scrollTo.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'scrollTo',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.scroll'],
  schema: ['any', 'selector?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [target, parentSelector]) {
    let scrollParent = window;
    if (parentSelector) {
      const el = ctx.dom.query(parentSelector)[0];
      if (el) {
        scrollParent = el;
      } else {
        diag('warn', 'scrollTo', `parent "${parentSelector}" matched 0 elements, using window`);
      }
    }

    const isWindow = scrollParent === window;

    const performScroll = (top, left = 0) => {
      if (isWindow) {
        window.scrollTo({ top, left, behavior: 'smooth' });
      } else {
        scrollParent.scrollTo({ top, left, behavior: 'smooth' });
      }
    };

    if (typeof target === 'number') {
      performScroll(target);
      return;
    }

    const el = ctx.dom.query(target)[0];
    if (!el) {
      diag('warn', 'scrollTo', `target "${target}" matched 0 elements`);
      return;
    }

    if (isWindow) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const parentRect = scrollParent.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      
      const scrollTop = scrollParent.scrollTop + (elRect.top - parentRect.top);
      const scrollLeft = scrollParent.scrollLeft + (elRect.left - parentRect.left);

      performScroll(scrollTop, scrollLeft);
    }
  },
};