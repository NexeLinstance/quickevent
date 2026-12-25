// Shared state and fade behavior used by showDialog and hideDialog.
export function setDialogState(dialog, state) {
  dialog.dataset.dialogState = state;
}

export function getDialogState(dialog) {
  return dialog.dataset.dialogState || 'idle';
}

export function runDialogFade(dialog, targetOpacity, duration, animationOptions, onEnd) {
  const currentOpacity = parseFloat(window.getComputedStyle(dialog).opacity) || 0;

  if (dialog.__currentAnimation) {
    dialog.__currentAnimation.cancel();
    dialog.__currentAnimation = null;
  }

  const anim = dialog.animate(
    [{ opacity: currentOpacity }, { opacity: targetOpacity }],
    { duration, ...animationOptions }
  );
  dialog.__currentAnimation = anim;

  anim.onfinish = () => {
    dialog.animate([{ opacity: targetOpacity }, { opacity: targetOpacity }], { duration: 0, fill: 'forwards' });
    anim.cancel();
    dialog.__currentAnimation = null;
    setDialogState(dialog, 'idle');
    if (onEnd) onEnd();
  };
}

export function fadeOutDialog(dialog, duration, onFinish, animationOptions = { easing: 'ease-out', fill: 'forwards' }) {
  setDialogState(dialog, 'hiding');

  runDialogFade(dialog, 0, duration, animationOptions, () => {
    dialog.getAnimations().forEach(animation => animation.cancel());
    unbindDialogReposition(dialog);
    if (dialog.open) dialog.close();
    if (onFinish) onFinish();
  });
}

export function unbindDialogAutoHide(dialog) {
  if (dialog.__autoHideListener) {
    window.removeEventListener('pointerdown', dialog.__autoHideListener, true);
    delete dialog.__autoHideListener;
  }
}

export function bindDialogReposition(dialog, update) {
  unbindDialogReposition(dialog);

  let rafId = null;
  const handler = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (dialog.open) update();
    });
  };

  dialog.__repositionUpdate = update;
  dialog.__repositionHandler = handler;
  window.addEventListener('scroll', handler, true);
  window.addEventListener('resize', handler);
}

export function unbindDialogReposition(dialog) {
  if (dialog.__repositionHandler) {
    window.removeEventListener('scroll', dialog.__repositionHandler, true);
    window.removeEventListener('resize', dialog.__repositionHandler);
    delete dialog.__repositionHandler;
  }
  delete dialog.__repositionUpdate;
}
