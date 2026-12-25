// src/commands/dialog/showDialog.js
import { diag, formatElement } from '../../core/diagnose.js';
import { setDialogState, getDialogState, runDialogFade, fadeOutDialog, unbindDialogAutoHide, bindDialogReposition } from './dialogHelper.js';
import { prepareHoverOpen } from './hoverMenuHelper.js';
import { applyEdgeFlip } from './dialogFlip.js';
import hideDialog from './hideDialog.js';

// ------------------------
// Reset styles
// ------------------------
function resetDialogStyles(dialog, anchorSelector = 'viewport') {
  // Viewport anchors stay fixed to the screen. Element and body anchors use
  // document coordinates so the browser scrolls them natively with the page.
  const position = anchorSelector === 'viewport' ? 'fixed' : 'absolute';
  dialog.animate([{}, {
    backgroundColor: 'transparent',
    border: 'none',
    margin: '0px',
    padding: '0px',
    outline: 'none',
    boxShadow: 'none',
    position,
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

// ------------------------
// Anchor rect
// ------------------------
function getAnchorRect(anchor) {
  if (anchor === 'viewport') {
    return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
  }
  if (anchor === 'body') {
    return { top: 0, left: 0, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight };
  }
  if (anchor instanceof Element) {
    return anchor.getBoundingClientRect();
  }
  if (typeof anchor === 'string') {
    const el = document.querySelector(anchor);
    return el ? el.getBoundingClientRect() : { top: 0, left: 0, width: 0, height: 0 };
  }
  return { top: 0, left: 0, width: 0, height: 0 };
}

function offsetSign(dialogPos, anchorPos, map) {
  return (map[dialogPos] ?? 0.5) > (map[anchorPos] ?? 0.5) ? -1 : 1;
}

// Document position of the dialog's absolute containing block (padding box).
function getContainingBlockOffset(dialog) {
  let el = dialog.parentElement;
  while (el && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    if (style && style.position && style.position !== 'static') {
      const rect = el.getBoundingClientRect();
      const borderLeft = parseFloat(style.borderLeftWidth) || 0;
      const borderTop = parseFloat(style.borderTopWidth) || 0;
      return {
        x: rect.left + (window.scrollX || 0) + borderLeft,
        y: rect.top + (window.scrollY || 0) + borderTop,
      };
    }
    el = el.parentElement;
  }
  return { x: 0, y: 0 };
}

// ------------------------
// Position dialog
// ------------------------
function positionDialog(dialog, dialogConfig, anchorConfig) {
  const [, posStr, offsetX, offsetY] = dialogConfig;
  const [anchorSelector, anchorPosStr] = anchorConfig;

  const anchorRect = getAnchorRect(anchorSelector);

  const [dPosX, dPosY] = posStr.split('-');
  const [aPosX, aPosY] = anchorPosStr.split('-');
  
  const map = { start: 0, center: 0.5, end: 1, top: 0, bottom: 1 };
  
  const offX = typeof offsetX === 'number' ? offsetX : parseFloat(offsetX || 0);
  const offY = typeof offsetY === 'number' ? offsetY : parseFloat(offsetY || 0);

  const x = anchorRect.left + (anchorRect.width * map[aPosX])
    - (dialog.offsetWidth * map[dPosX]) + (offX * offsetSign(dPosX, aPosX, map));
  const y = anchorRect.top + (anchorRect.height * map[aPosY])
    - (dialog.offsetHeight * map[dPosY]) + (offY * offsetSign(dPosY, aPosY, map));

  const adjusted = applyEdgeFlip(dialog, dialogConfig, anchorConfig, {
    x, y, offX, offY, anchorRect, map,
  });

  // Element anchors are placed in document coordinates, so the browser scrolls
  // the dialog natively with the page (no scroll listener needed).
  const isElementAnchor = anchorSelector !== 'viewport' && anchorSelector !== 'body';
  let finalX = adjusted.x;
  let finalY = adjusted.y;
  if (isElementAnchor) {
    const cb = getContainingBlockOffset(dialog);
    finalX = adjusted.x + (window.scrollX || 0) - cb.x;
    finalY = adjusted.y + (window.scrollY || 0) - cb.y;
  }

  dialog.style.transform = `translate(calc(${finalX}px), calc(${finalY}px))`;
}

// ------------------------
// Fade in / out
// ------------------------
function fadeIn(dialog, dialogConfig, anchorConfig, duration, delay) {
  resetDialogStyles(dialog, anchorConfig?.[0]);
  
  if (!dialog.open) {
    dialog.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 0, fill: 'forwards' });
    dialog.show(); 
  }

  if (dialogConfig && anchorConfig) {
    positionDialog(dialog, dialogConfig, anchorConfig);
  }

  setDialogState(dialog, 'showing');
  runDialogFade(dialog, 1, duration, { delay, easing: 'ease-out', fill: 'forwards' });
}

// ------------------------
// Auto-hide
// ------------------------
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
      unbindDialogAutoHide(dialog);
      fadeOutDialog(dialog, duration, undefined, { delay: 0, easing: 'ease-out', fill: 'forwards' });
    }
  };

  dialog.__autoHideListener = handler;
  setTimeout(() => {
    if (dialog.__autoHideListener === handler) {
      window.addEventListener('pointerdown', handler, true);
    }
  }, 10);
}

// ------------------------
// Chain helpers
// ------------------------
function closeChainedDialogs(dialog, duration) {
  const chainValue = dialog.getAttribute('chain');
  if (!chainValue) return;

  document.querySelectorAll(`dialog[chain="${chainValue}"]`).forEach(otherDialog => {
    if (otherDialog !== dialog && otherDialog.open) {
      unbindDialogAutoHide(otherDialog);
      fadeOutDialog(otherDialog, duration, undefined, { delay: 0, easing: 'ease-out', fill: 'forwards' });
    }
  });
}

// ------------------------
// showDialog (internal)
// ------------------------
function showDialog(dialog, dialogConfig, anchorConfig, autoHide, duration, fade, delay) {
  // Showing a native dialog can focus its first control and scroll it into view.
  // Preserve the page position because dialog placement should not move the page.
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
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
    
    if (!dialog.open) dialog.show();
    resetDialogStyles(dialog, anchorConfig?.[0]);
    
    if (dialogConfig && anchorConfig) {
      positionDialog(dialog, dialogConfig, anchorConfig);
    }

    dialog.style.opacity = '0';
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 0, delay: delay, fill: 'forwards' });
  }

  if (autoHide) bindAutoHide(dialog, duration);

  const anchorSelector = anchorConfig?.[0];
  if (anchorSelector && anchorSelector !== 'viewport' && anchorSelector !== 'body') {
    bindDialogReposition(dialog, () => positionDialog(dialog, dialogConfig, anchorConfig));
  }

  window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'showDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['array', 'array?', 'number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [dialogConfig, anchorConfig, _delay, duration]) {
    const selector = dialogConfig?.[0];
    if (!selector) {
      diag('error', 'showDialog', 'missing dialog selector');
      return;
    }

    const dialogCfg = [
      selector,
      dialogConfig[1] ?? 'start-center',
      dialogConfig[2] ?? 4,
      dialogConfig[3] ?? 0,
      dialogConfig[4] ?? true,
    ];
    const anchorCfg = [
      anchorConfig?.[0] ?? ctx.element ?? 'viewport',
      anchorConfig?.[1] ?? 'end-center',
    ];
    const delay = _delay ?? 0;
    const dur = duration ?? 500;

    prepareHoverOpen(ctx, dialogCfg, dur, hideDialog);

    const dialog = ctx.dom.query(dialogCfg[0])[0];

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!dialog) {
      diag('error', 'showDialog', `no element matched "${dialogCfg[0]}"`);
      return;
    }

    // ------------------------
    // Guard: not a <dialog>
    // ------------------------
    if (!(dialog instanceof HTMLDialogElement)) {
      diag('warn', 'showDialog', `"${dialogCfg[0]}" is not a <dialog> element`, {
        element: formatElement(dialog),
      });
      return;
    }

    const currentState = getDialogState(dialog);
    diag('debug', 'showDialog', `${formatElement(dialog)} state=${currentState}`, {
      position: dialogCfg[1],
      autoHide: dialogCfg[4],
    });

    // Already visible: don't re-run (no fade-out + fade-in churn on re-hover).
    if (dialog.open && currentState !== 'hiding') {
      diag('debug', 'showDialog', `${formatElement(dialog)} already open, skipped`);
      return;
    }

    const autoHide = dialogCfg[4];

    if (dialog.open) {
      fadeOutDialog(dialog, 150, () => {
        showDialog(dialog, dialogCfg, anchorCfg, autoHide, dur, true, delay);
      }, { delay: 0, easing: 'ease-out', fill: 'forwards' });
    } else {
      showDialog(dialog, dialogCfg, anchorCfg, autoHide, dur, true, delay);
    }
  },
};
