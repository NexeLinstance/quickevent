import { diag } from '../../core/diagnose.js';
import { addSpinnerInstanceStyle, nextSpinnerClass, sanitizeCssValue } from './spinnerStyles.js';

const SPINNERS = {
  ring: true,
};

const DEFAULT_PRESET = 'ring';
const DEFAULT_SIZE = '1rem';
const SPIN_DURATION = 700;

const activeSpinners = new WeakMap();
let viewportSpinner = null;

function waitDelay(delay) {
  const ms = Number(delay) || 0;
  if (ms <= 0) return Promise.resolve();
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getViewportHost() {
  return document.body || document.documentElement || null;
}

function resolveTarget(ctx, targetSelector) {
  if (targetSelector === 'viewport') {
    return { key: 'viewport', host: getViewportHost(), isViewport: true };
  }

  const host = ctx.dom.query(targetSelector)[0];
  if (!host) return null;
  return { key: host, host, isViewport: false };
}

function getComputedPosition(el) {
  if (typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
    return null;
  }
  return window.getComputedStyle(el)?.position ?? null;
}

function cleanupEntry(entry) {
  if (!entry) return;
  if (entry.anim && typeof entry.anim.cancel === 'function') {
    entry.anim.cancel();
  }
  if (entry.wrapper) {
    if (typeof entry.wrapper.remove === 'function') {
      entry.wrapper.remove();
    } else if (entry.wrapper.parentNode && typeof entry.wrapper.parentNode.removeChild === 'function') {
      entry.wrapper.parentNode.removeChild(entry.wrapper);
    }
  }
  if (entry.addedHostClass && entry.host?.classList?.remove) {
    entry.host.classList.remove('qe-spinner-host');
  }
}

function removeExistingSpinner(target) {
  if (target.isViewport) {
    if (viewportSpinner) {
      cleanupEntry(viewportSpinner);
      viewportSpinner = null;
    }
    return;
  }
  const existing = activeSpinners.get(target.key);
  if (existing) {
    cleanupEntry(existing);
    activeSpinners.delete(target.key);
  }
}

export function showSpinner(ctx, targetSelector, preset = DEFAULT_PRESET, size = DEFAULT_SIZE, color = null) {
  const presetName = preset || DEFAULT_PRESET;
  if (!SPINNERS[presetName]) {
    diag('warn', 'showSpiner', `unknown spinner preset "${presetName}"`);
    return;
  }

  const target = resolveTarget(ctx, targetSelector);
  if (!target || !target.host) {
    diag('warn', 'showSpiner', `target "${targetSelector}" not found`);
    return;
  }

  removeExistingSpinner(target);

  const safeSize = sanitizeCssValue(size) || DEFAULT_SIZE;
  const safeColor = sanitizeCssValue(color);

  const wrapper = document.createElement('div');
  wrapper.className = target.isViewport ? 'qe-spinner-viewport' : 'qe-spinner-layer';

  const ring = document.createElement('div');
  const instanceClass = nextSpinnerClass();
  ring.className = `qe-spinner-ring ${instanceClass}`;
  addSpinnerInstanceStyle(instanceClass, { size: safeSize, color: safeColor });

  wrapper.appendChild(ring);

  let addedHostClass = false;
  if (!target.isViewport && getComputedPosition(target.host) === 'static') {
    target.host.classList?.add('qe-spinner-host');
    addedHostClass = true;
  }

  target.host.appendChild(wrapper);

  let anim = null;
  if (typeof ring.animate === 'function') {
    anim = ring.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: SPIN_DURATION, iterations: Infinity, easing: 'linear' }
    );
  }

  const entry = { wrapper, anim, host: target.host, addedHostClass };
  if (target.isViewport) {
    viewportSpinner = entry;
  } else {
    activeSpinners.set(target.key, entry);
  }
}

export function hideSpinner(ctx, targetSelector) {
  const target = resolveTarget(ctx, targetSelector);
  if (!target || !target.host) {
    diag('warn', 'hideSpiner', `target "${targetSelector}" not found`);
    return;
  }

  if (target.isViewport) {
    if (!viewportSpinner) {
      diag('debug', 'hideSpiner', 'no viewport spinner to hide');
      return;
    }
    cleanupEntry(viewportSpinner);
    viewportSpinner = null;
    return;
  }

  const existing = activeSpinners.get(target.key);
  if (!existing) {
    diag('debug', 'hideSpiner', `no spinner on "${targetSelector}"`);
    return;
  }
  cleanupEntry(existing);
  activeSpinners.delete(target.key);
}

export { waitDelay };
