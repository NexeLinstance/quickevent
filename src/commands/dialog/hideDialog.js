// src/commands/dialog/hideDialog.js
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// State helpers
// ------------------------
function setDialogState(dialog, state) {
  dialog.dataset.dialogState = state;
}

function getDialogState(dialog) {
  return dialog.dataset.dialogState || 'idle';
}

// ------------------------
// Fade animation
// ------------------------
function runFadeAnimation(dialog, targetOpacity, duration, onEnd) {
  const currentOpacity = parseFloat(window.getComputedStyle(dialog).opacity) || 0;

  if (dialog.__currentAnimation) {
    dialog.__currentAnimation.cancel();
    dialog.__currentAnimation = null;
  }

  const anim = dialog.animate([{ opacity: currentOpacity }, { opacity: targetOpacity }], {
    duration: duration,
    easing: 'ease-out',
    fill: 'forwards'
  });

  dialog.__currentAnimation = anim;

  anim.onfinish = () => {
    dialog.animate([{ opacity: targetOpacity }, { opacity: targetOpacity }], { duration: 0, fill: 'forwards' });
    anim.cancel();
    dialog.__currentAnimation = null;
    setDialogState(dialog, 'idle');
    if (onEnd) onEnd();
  };
}

function fadeOut(dialog, duration, onFinish) {
  setDialogState(dialog, 'hiding');

  runFadeAnimation(dialog, 0, duration, () => {
    dialog.getAnimations().forEach(a => a.cancel());
    if (dialog.open) dialog.close();
    if (onFinish) onFinish();
  });
}

// ------------------------
// Auto-hide cleanup
// ------------------------
function unbindAutoHide(dialog) {
  if (dialog.__autoHideListener) {
    window.removeEventListener('pointerdown', dialog.__autoHideListener, true);
    delete dialog.__autoHideListener;
  }
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'hideDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['selector', 'number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, _delay, duration = 150]) {
    const dialog = ctx.dom.query(selector)[0];

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!dialog) {
      diag('warn', 'hideDialog', `no element matched "${selector}"`);
      return;
    }

    // ------------------------
    // Guard: not open
    // ------------------------
    if (!dialog.open) {
      diag('debug', 'hideDialog', `"${selector}" is not open, ignored`);
      return;
    }

    const currentState = getDialogState(dialog);

    // ------------------------
    // Guard: already hiding
    // ------------------------
    if (currentState === 'hiding') {
      diag('debug', 'hideDialog', `"${selector}" is already hiding, ignored`);
      return;
    }

    diag('debug', 'hideDialog', `${formatElement(dialog)} state=${currentState}`);

    unbindAutoHide(dialog);
    fadeOut(dialog, duration, () => {});
  },
};