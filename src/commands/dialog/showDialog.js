// src/commands/dialog/showDialog.js

function setDialogState(dialog, state) {
  dialog.dataset.dialogState = state;
}

function getDialogState(dialog) {
  return dialog.dataset.dialogState || 'idle';
}

function resetDialogStyles(dialog) {
  dialog.animate([{}, {
    backgroundColor: 'transparent',
    border: 'none',
    margin: '0px',
    padding: '0px',
    outline: 'none',
    boxShadow: 'none',
    zIndex: '999999',
    left: '0px',
    top: '0px',
    bottom: 'auto',
    right: 'auto',
    width: 'auto',
    height: 'auto',
    overflow: 'visible',
  }], { duration: 0, fill: 'forwards' });
}

function getAnchorRect(anchor) {
  if (anchor === 'viewport') {
    return { top: window.scrollY, left: window.scrollX, width: window.innerWidth, height: window.innerHeight };
  }
  if (anchor === 'body') {
    return { top: 0, left: 0, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight };
  }
  if (anchor instanceof Element) {
    const rect = anchor.getBoundingClientRect();
    return { 
      top: rect.top + window.scrollY, 
      left: rect.left + window.scrollX, 
      width: rect.width, 
      height: rect.height 
    };
  }
  if (typeof anchor === 'string') {
    const el = document.querySelector(anchor);
    if (!el) return { top: 0, left: 0, width: 0, height: 0 };
    const rect = el.getBoundingClientRect();
    return { 
      top: rect.top + window.scrollY, 
      left: rect.left + window.scrollX, 
      width: rect.width, 
      height: rect.height 
    };
  }
  return { top: 0, left: 0, width: 0, height: 0 };
}

function positionDialog(dialog, dialogConfig, anchorConfig) {
  const [, posStr, offsetX, offsetY] = dialogConfig;
  const [anchorSelector, anchorPosStr] = anchorConfig;

  const isFixed = anchorSelector === 'viewport';
  
  dialog.style.position = isFixed ? 'fixed' : 'absolute';

  let anchorRect;
  if (isFixed) {
    anchorRect = { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
  } else if (anchorSelector === 'body') {
    anchorRect = { top: 0, left: 0, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight };
  } else {
    let el = typeof anchorSelector === 'string' ? document.querySelector(anchorSelector) : anchorSelector;
    if (!el) {
      anchorRect = { top: 0, left: 0, width: 0, height: 0 };
    } else {
      const rect = el.getBoundingClientRect();
      anchorRect = {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height
      };
    }
  }

  const [dPosX, dPosY] = posStr.split('-');
  const [aPosX, aPosY] = anchorPosStr.split('-');
  
  const map = { start: 0, center: 0.5, end: 1, top: 0, bottom: 1 };
  
  const x = anchorRect.left + (anchorRect.width * map[aPosX]) - (dialog.offsetWidth * map[dPosX]);
  const y = anchorRect.top + (anchorRect.height * map[aPosY]) - (dialog.offsetHeight * map[dPosY]);

  const offX = typeof offsetX === 'number' ? offsetX : parseFloat(offsetX || 0);
  const offY = typeof offsetY === 'number' ? offsetY : parseFloat(offsetY || 0);

  dialog.style.transform = `translate(calc(${x + offX}px), calc(${y + offY}px))`;
}

function runFadeAnimation(dialog, targetOpacity, duration, delay, onEnd) {
  const currentOpacity = parseFloat(window.getComputedStyle(dialog).opacity) || 0;

  if (dialog.__currentAnimation) {
    dialog.__currentAnimation.cancel();
    dialog.__currentAnimation = null;
  }

  const anim = dialog.animate([{ opacity: currentOpacity }, { opacity: targetOpacity }], {
    duration: duration,
    delay: delay, 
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

function fadeIn(dialog, dialogConfig, anchorConfig, duration, delay) {
  if (dialog.parentElement !== document.body) {
    document.body.appendChild(dialog);
  }
  
  resetDialogStyles(dialog);
  
  if (!dialog.open) {
    dialog.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 0, fill: 'forwards' });
    dialog.show(); 
  }

  if (dialogConfig && anchorConfig) {
    positionDialog(dialog, dialogConfig, anchorConfig);
  }

  setDialogState(dialog, 'showing');
  runFadeAnimation(dialog, 1, duration, delay);
}

function fadeOut(dialog, duration, onFinish) {
  setDialogState(dialog, 'hiding');

  runFadeAnimation(dialog, 0, duration, 0, () => {
    dialog.getAnimations().forEach(a => a.cancel());
    if (dialog.open) dialog.close();
    if (onFinish) onFinish();
  });
}

function isClickOutside(dialog, event) {
  if (dialog.contains(event.target)) return false;
  if (dialog.__anchorElement && dialog.__anchorElement.contains(event.target)) return false;
  return true;
}

function bindAutoHide(dialog, duration) {
  if (dialog.__autoHideListener) return;

  const handler = (event) => {
    if (getDialogState(dialog) === 'hiding') return;
    if (isClickOutside(dialog, event)) {
      unbindAutoHide(dialog);
      fadeOut(dialog, duration);
    }
  };

  dialog.__autoHideListener = handler;
  setTimeout(() => {
    if (dialog.__autoHideListener === handler) {
      window.addEventListener('pointerdown', handler, true);
    }
  }, 10);
}

function unbindAutoHide(dialog) {
  if (dialog.__autoHideListener) {
    window.removeEventListener('pointerdown', dialog.__autoHideListener, true);
    delete dialog.__autoHideListener;
  }
}

function closeChainedDialogs(dialog, duration) {
  const chainValue = dialog.getAttribute('chain');
  if (!chainValue) return;

  document.querySelectorAll(`dialog[chain="${chainValue}"]`).forEach(otherDialog => {
    if (otherDialog !== dialog && otherDialog.open) {
      unbindAutoHide(otherDialog);
      fadeOut(otherDialog, duration);
    }
  });
}

function showDialog(dialog, dialogConfig, anchorConfig, autoHide, duration, fade, delay) {
  const currentState = getDialogState(dialog);
  if (currentState === 'showing' || (dialog.open && currentState === 'idle')) return;
  
  if (anchorConfig && anchorConfig[0] !== 'viewport' && anchorConfig[0] !== 'body') {
    dialog.__anchorElement = anchorConfig[0] instanceof Element 
      ? anchorConfig[0] 
      : document.querySelector(anchorConfig[0]);
  }

  closeChainedDialogs(dialog, duration);
  if (fade) {
    fadeIn(dialog, dialogConfig, anchorConfig, duration, delay);
  } else {
    if (dialog.__currentAnimation) {
      dialog.__currentAnimation.cancel();
      dialog.__currentAnimation = null;
    }
    dialog.getAnimations().forEach(a => a.cancel());
    setDialogState(dialog, 'idle');
    
    if (dialog.parentElement !== document.body) {
      document.body.appendChild(dialog);
    }
    
    if (!dialog.open) dialog.show();
    resetDialogStyles(dialog);
    
    if (dialogConfig && anchorConfig) {
      positionDialog(dialog, dialogConfig, anchorConfig);
    }

  
    dialog.style.opacity = '0';
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 0, delay: delay, fill: 'forwards' });
  }

  if (autoHide) bindAutoHide(dialog, duration);
}

export default {
  name: 'showDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['array', 'array', 'number', 'number'],
  run(ctx, [dialogConfig, anchorConfig, _delay = 0, duration]) {
    const dialog = ctx.dom.query(dialogConfig[0])[0];
    if (!dialog) return;
    
    const autoHide = dialogConfig[4];

    if (dialog.open) {
      fadeOut(dialog, 150, () => {
        showDialog(dialog, dialogConfig, anchorConfig, autoHide, duration, true, _delay);
      });
    } else {
      showDialog(dialog, dialogConfig, anchorConfig, autoHide, duration, true, _delay);
    }
  }
};