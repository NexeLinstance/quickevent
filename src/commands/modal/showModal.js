// src/commands/modal/showModal.js
import { ANIMATIONS, applyReset, getState, setState, closeModal } from './modalHelper.js';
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
  name: 'showModal',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.modal'],
  schema: ['selector', 'object?', 'boolean?', 'number?', 'number?', 'string?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, backdropStyle = {}, autoHide = true, delay = 0, duration = 300, type = 'fade']) {
    const els = ctx.dom.query(selector);

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!els.length) {
      diag('error', 'showModal', `no element matched "${selector}"`);
      throw new Error(`showModal: "${selector}" not found`);
    }

    els.forEach((el) => {
      // ------------------------
      // Guard: not a <dialog>
      // ------------------------
      if (!(el instanceof HTMLDialogElement)) {
        diag('warn', 'showModal', `"${selector}" is not a <dialog> element`, {
          element: formatElement(el),
        });
        return;
      }

      // ------------------------
      // Guard: animating
      // ------------------------
      if (el._qeAnimating) {
        diag('debug', 'showModal', `"${selector}" is animating, ignored`, {
          element: formatElement(el),
        });
        return;
      }

      // ------------------------
      // Guard: already open
      // ------------------------
      const state = getState(el);
      if (state === 'opening' || (el.open && state === 'open')) {
        diag('debug', 'showModal', `"${selector}" already ${state}`, {
          element: formatElement(el),
        });
        return;
      }

      el._qeAnimating = true;

      const bg = backdropStyle.backgroundColor ?? 'rgba(0,0,0,0.5)';
      const filter = backdropStyle.filter ?? 'none';
      el._qeBackdropStyle = { bg, filter };

      // ------------------------
      // Guard: unknown animation type
      // ------------------------
      const preset = ANIMATIONS[type] || ANIMATIONS.none;
      if (!ANIMATIONS[type]) {
        diag('warn', 'showModal', `unknown animation type "${type}", using "none"`, {
          available: Object.keys(ANIMATIONS),
        });
      }

      // ------------------------
      // Closing → reopening
      // ------------------------
      if (state === 'closing') {
        setState(el, 'opening');
        if (el._qeFadeAnim) el._qeFadeAnim.cancel();
        if (el._qeBackdropAnim) el._qeBackdropAnim.cancel();

        if (preset.in) {
          el._qeFadeAnim = el.animate([{}, preset.in[1]], { duration, delay, fill: 'forwards', easing: 'ease' });
        }
        el._qeBackdropAnim = el.animate([{ opacity: 0 }, { opacity: 1 }], { pseudoElement: '::backdrop', duration, delay, fill: 'forwards', easing: 'ease' });

        Promise.all([
          el._qeFadeAnim ? el._qeFadeAnim.finished : Promise.resolve(),
          el._qeBackdropAnim.finished
        ]).then(() => {
          if (getState(el) === 'opening') setState(el, 'open');
          el._qeAnimating = false;
        }).catch(() => {
          el._qeAnimating = false;
        });
        return;
      }

      // ------------------------
      // Normal opening
      // ------------------------
      applyReset(el);
      el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 0, fill: 'forwards' });
      if (!el.open) el.showModal();
      setState(el, 'opening');

      el._qeBackdropAnim = el.animate(
        [{ backgroundColor: bg, backdropFilter: filter, opacity: 0 }, { backgroundColor: bg, backdropFilter: filter, opacity: 1 }],
        { pseudoElement: '::backdrop', duration, delay, fill: 'forwards', easing: 'ease' }
      );

      if (preset.in) {
        el._qeFadeAnim = el.animate(preset.in, { duration, delay, fill: 'forwards', easing: 'ease' });
      } else {
        el.getAnimations().forEach(a => {
          if (a.effect && a.effect.pseudoElement) return;
          a.cancel();
        });
        el._qeFadeAnim = null;
      }

      Promise.all([
        el._qeFadeAnim ? el._qeFadeAnim.finished : Promise.resolve(),
        el._qeBackdropAnim.finished
      ]).then(() => {
        if (getState(el) === 'opening') setState(el, 'open');
        el._qeAnimating = false;
      }).catch(() => {
        el._qeAnimating = false;
      });

      // ------------------------
      // Auto-hide bindings
      // ------------------------
      unbindAutoHide(el);

      if (autoHide) {
        const clickHandler = (e) => {
          if (el._qeAnimating) return;
          if (e.target === el) {
            closeModal(el, 0, duration, type);
          }
        };
        const cancelHandler = (e) => {
          e.preventDefault();
          if (el._qeAnimating) return;
          closeModal(el, 0, duration, type);
        };
        el.addEventListener('click', clickHandler);
        el.addEventListener('cancel', cancelHandler);
        el.__qeClickHandler = clickHandler;
        el.__qeCancelHandler = cancelHandler;
      } else {
        const cancelHandler = (e) => {
          e.preventDefault();
          if (el._qeAnimating) return;
        };
        el.addEventListener('cancel', cancelHandler);
        el.__qeCancelHandler = cancelHandler;
      }
    });
  },
};