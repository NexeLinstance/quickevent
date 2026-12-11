// src/commands/modal/modalHelper.js
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// Animation presets
// ------------------------
const ANIMATIONS = {
  fade: {
    in: [{ opacity: 0 }, { opacity: 1 }],
    out: [{ opacity: 0 }]
  },
  zoom: {
    in: [{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'scale(1)' }],
    out: [{ opacity: 0, transform: 'scale(0.8)' }]
  },
  slideDown: {
    in: [{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'translateY(0)' }],
    out: [{ opacity: 0, transform: 'translateY(-40px)' }]
  },
  slideUp: {
    in: [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'translateY(0)' }],
    out: [{ opacity: 0, transform: 'translateY(40px)' }]
  },
  slideLeft: {
    in: [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'translateY(0)' }],
    out: [{ opacity: 0, transform: 'translateX(40px)' }]
  },
  slideRight: {
    in: [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'translateY(0)' }],
    out: [{ opacity: 0, transform: 'translateX(-40px)' }]
  },
  none: {
    in: null,
    out: null
  }
};

// ------------------------
// Reset styles
// ------------------------
const RESET_STYLES = {
  backgroundColor: 'transparent',
  border: 'none',
  boxShadow: 'none',
};

function applyReset(el) {
  el.animate([{}, RESET_STYLES], { duration: 0, fill: 'forwards' });
}

// ------------------------
// State helpers
// ------------------------
function getState(el) {
  return el.dataset.modalState || 'idle';
}

function setState(el, state) {
  el.dataset.modalState = state;
}

// ------------------------
// Opacity helpers
// ------------------------
function getCurrentOpacity(el) {
  return parseFloat(getComputedStyle(el).opacity) || 0;
}

// ------------------------
// closeModal
// ------------------------
function closeModal(el, delay = 0, duration = 300, type = 'fade') {
  // ------------------------
  // Guards
  // ------------------------
  if (!(el instanceof HTMLDialogElement)) {
    diag('warn', 'closeModal', 'not a <dialog> element', { element: formatElement(el) });
    return;
  }
  if (!el.open) {
    diag('debug', 'closeModal', 'dialog is not open', { element: formatElement(el) });
    return;
  }
  if (getState(el) === 'closing') {
    diag('debug', 'closeModal', 'already closing', { element: formatElement(el) });
    return;
  }

  const preset = ANIMATIONS[type] || ANIMATIONS.none;
  if (!ANIMATIONS[type]) {
    diag('warn', 'closeModal', `unknown animation type "${type}", using "none"`, {
      available: Object.keys(ANIMATIONS),
    });
  }

  const { bg = 'rgba(0,0,0,0.5)', filter = 'none' } = el._qeBackdropStyle || {};

  setState(el, 'closing');
  el._qeAnimating = true;

  // ------------------------
  // Capture start opacity
  // ------------------------
  let startOpacity = 1;
  if (el._qeFadeAnim) {
    el._qeFadeAnim.pause();
    startOpacity = getCurrentOpacity(el);
    el._qeFadeAnim.cancel();
    el._qeFadeAnim = null;
  } else {
    startOpacity = getCurrentOpacity(el) || 0;
  }

  el.style.opacity = startOpacity;

  if (el._qeBackdropAnim) {
    el._qeBackdropAnim.cancel();
    el._qeBackdropAnim = null;
  }

  // ------------------------
  // No animation — just close
  // ------------------------
  if (!preset.out || duration === 0) {
    if (el.open) el.close();
    setState(el, 'idle');
    el.getAnimations().forEach(a => a.cancel());
    el.style.opacity = '';
    el._qeAnimating = false;
    return;
  }

  // ------------------------
  // Run fade out
  // ------------------------
  const startAnimation = () => {
    if (getState(el) !== 'closing') return;

    el._qeBackdropAnim = el.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { pseudoElement: '::backdrop', duration, fill: 'forwards', easing: 'ease' }
    );

    const outFrame = { opacity: preset.out[0].opacity };
    if (preset.out[0].transform !== undefined) {
      outFrame.transform = preset.out[0].transform;
    }

    el._qeFadeAnim = el.animate(
      [{ opacity: startOpacity }, outFrame],
      { duration, fill: 'forwards', easing: 'ease' }
    );

    Promise.all([
      el._qeFadeAnim.finished,
      el._qeBackdropAnim.finished
    ]).then(() => {
      if (getState(el) === 'closing') {
        if (el.open) el.close();
        setState(el, 'idle');
        el.getAnimations().forEach(a => a.cancel());
        el.style.opacity = '';
        if (el.__qeBackdropTimer) {
          clearTimeout(el.__qeBackdropTimer);
          delete el.__qeBackdropTimer;
        }
      }
      el._qeAnimating = false;
    }).catch(() => {
      el._qeAnimating = false;
    });
  };

  if (delay > 0) {
    el.__qeBackdropTimer = setTimeout(startAnimation, delay);
  } else {
    startAnimation();
  }
}

// Shared cleanup for the auto-hide listeners installed by showModal.
export function unbindAutoHide(el) {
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
// Exports
// ------------------------
export { ANIMATIONS, applyReset, getState, setState, closeModal };