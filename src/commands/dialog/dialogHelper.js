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
