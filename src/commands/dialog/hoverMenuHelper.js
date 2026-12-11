// Pre-execution hook for showDialog / hideDialog.
//
// If the element that fired the event carries a `submenu="selector"` attribute,
// the dialog is treated as a hover submenu: moving between the trigger and its
// panel keeps it open, and leaving starts a grace timer (default 700ms) instead
// of closing immediately. Without a `submenu` attribute the commands run exactly
// as before.
//
// Optional `submenu-delay="ms"` on the trigger overrides the grace period.

const DEFAULT_GRACE = 200;

// trigger element -> grace timer id
const graceTimers = new WeakMap();

export function isInside(element, target) {
  if (!element || typeof Element === 'undefined' || !(target instanceof Element)) {
    return false;
  }
  return element === target || element.contains(target);
}

export function getSubmenuSelector(trigger) {
  return trigger?.getAttribute?.('submenu') ?? null;
}

function readGrace(trigger, name) {
  const raw = trigger?.getAttribute?.(name);
  if (raw === null || raw === undefined || raw === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function getGrace(trigger) {
  // Accept both `submenu-delay` and the Python-builder style `submenu__delay`.
  return readGrace(trigger, 'submenu-delay')
    ?? readGrace(trigger, 'submenu__delay')
    ?? DEFAULT_GRACE;
}

// The nearest ancestor <dialog> that contains the trigger, i.e. the parent
// panel of the submenu being opened.
function findParentPanel(trigger, panel) {
  if (typeof trigger?.closest !== 'function') return null;
  const found = trigger.closest('dialog');
  return found && found !== panel ? found : null;
}

// Cancel pending closes for the panel's own trigger and every ancestor panel's
// trigger, so entering a child submenu keeps its parents open.
function cancelAncestorGrace(panel) {
  let current = panel;
  while (current) {
    const state = current.__hoverMenuState;
    if (state?.trigger) cancelGrace(state.trigger);
    current = current.__parentPanel ?? null;
  }
}

export function cancelGrace(trigger) {
  const timer = graceTimers.get(trigger);
  if (timer) {
    clearTimeout(timer);
    graceTimers.delete(trigger);
  }
}

function scheduleGrace(trigger, fn, ms) {
  cancelGrace(trigger);
  const timer = setTimeout(() => {
    graceTimers.delete(trigger);
    fn();
  }, ms);
  graceTimers.set(trigger, timer);
}

// Defer (or skip) a hide when the pointer is on the trigger / panel.
function requestHide(ctx, selector, duration, hide, trigger, event) {
  const panel = ctx.dom.query(selector)[0];
  if (!panel) return;

  if (isInside(panel, event?.relatedTarget) || isInside(trigger, event?.relatedTarget)) {
    cancelGrace(trigger);
    return;
  }

  scheduleGrace(trigger, () => {
    if (!panel.open) return;
    ctx.__hoverBypass = true;
    try {
      hide.run(ctx, [selector, 0, duration]);
    } finally {
      ctx.__hoverBypass = false;
    }
  }, getGrace(trigger));
}

function bindPanel(panel, state) {
  panel.__hoverMenuState = state;
  if (panel.__hoverMenuBound) return;
  panel.__hoverMenuBound = true;

  panel.addEventListener('mouseenter', () => {
    cancelAncestorGrace(panel);
  });

  panel.addEventListener('mouseleave', (event) => {
    const current = panel.__hoverMenuState;
    if (!current) return;
    if (isInside(current.trigger, event.relatedTarget)) {
      cancelGrace(current.trigger);
      return;
    }
    requestHide(current.ctx, current.selector, current.duration, current.hide, current.trigger, event);
  });
}

// Called at the top of showDialog.run. Returns nothing: showDialog always runs
// its normal logic afterwards (position, duration, fade, ...).
export function prepareHoverOpen(ctx, dialogConfig, duration, hide) {
  const trigger = ctx.element;
  const selector = getSubmenuSelector(trigger);
  if (!selector) return;

  cancelGrace(trigger);

  const panel = ctx.dom.query(dialogConfig[0])[0];
  if (!panel) return;

  panel.__parentPanel = findParentPanel(trigger, panel);

  bindPanel(panel, {
    ctx,
    trigger,
    selector: dialogConfig[0],
    duration: 150,
    hide,
  });
}

// Called at the top of hideDialog.run. Returns true when the hide was deferred
// or skipped (submenu behavior), false when the normal hide should proceed.
export function deferHoverClose(ctx, selector, duration, hide) {
  if (ctx.__hoverBypass) return false;

  const trigger = ctx.element;
  if (!getSubmenuSelector(trigger)) return false;

  const panel = ctx.dom.query(selector)[0];
  if (!panel) return false;

  requestHide(ctx, selector, duration, hide, trigger, ctx.event);
  return true;
}
