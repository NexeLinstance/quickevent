// src/commands/modal/hideModal.js
import { closeModal } from './modalHelper.js';
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// Local helpers
// ------------------------
function unbindAutoHide(el) {
  if (el.__qeClickHandler) {
    el.removeEventListener('click', el.__qeClickHandler);
    delete el.__qeClickHandler;
  }
  if (el.__qeCancelHandler) {
    el.removeEventListener('cancel', el.__qeCancelHandler);
    delete el.__qeCancelHandler;
  }
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'hideModal',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.modal'],
  schema: ['selector', 'number?', 'number?', 'string?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, delay = 0, duration = 300, type = 'fade']) {
    const els = ctx.dom.query(selector);

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!els.length) {
      diag('warn', 'hideModal', `no element matched "${selector}"`);
      return;
    }

    els.forEach((el) => {
      // ------------------------
      // Guard: animating
      // ------------------------
      if (el._qeAnimating) {
        diag('debug', 'hideModal', `"${selector}" is animating, ignored`, {
          element: formatElement(el),
        });
        return;
      }

      unbindAutoHide(el);
      closeModal(el, delay, duration, type);
    });
  },
};