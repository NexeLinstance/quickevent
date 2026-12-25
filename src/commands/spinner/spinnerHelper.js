import { diag } from '../../core/diagnose.js';
import {
  setSpinnerInstanceStyle,
  removeSpinnerInstanceStyle,
  nextSpinnerClass,
  sanitizeCssValue,
} from './spinnerStyles.js';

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

function getOverlayHost() {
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

function cleanupEntry(entry) {
  if (!entry) return;
  if (entry.anim && typeof entry.anim.cancel === 'function') {
    entry.anim.cancel();
  }
  if (entry.cleanupPosition) entry.cleanupPosition();
  if (entry.ringClass) removeSpinnerInstanceStyle(entry.ringClass);
  if (entry.layerClass) removeSpinnerInstanceStyle(entry.layerClass);
  if (entry.wrapper) {
    if (typeof entry.wrapper.remove === 'function') {
      entry.wrapper.remove();
    } else if (entry.wrapper.parentNode && typeof entry.wrapper.parentNode.removeChild === 'function') {
      entry.wrapper.parentNode.removeChild(entry.wrapper);
    }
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

function normalizeOffset(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) && value !== 0 ? `${value}px` : null;
  }
  return sanitizeCssValue(value);
}

function positionLayer(layerClass, host) {
  const rect = host.getBoundingClientRect();
  setSpinnerInstanceStyle(layerClass, [
    `left: ${rect.left}px;`,
    `top: ${rect.top}px;`,
    `width: ${rect.width}px;`,
    `height: ${rect.height}px;`,
  ]);
}

export function showSpinner(ctx, targetSelector, preset = DEFAULT_PRESET, size = DEFAULT_SIZE, color = null, offsetX = 0, offsetY = 0) {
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
  const safeOffsetX = normalizeOffset(offsetX);
  const safeOffsetY = normalizeOffset(offsetY);

  const wrapper = document.createElement('div');
  const layerClass = target.isViewport ? null : nextSpinnerClass();
  wrapper.className = target.isViewport
    ? 'qe-spinner-viewport'
    : `qe-spinner-layer ${layerClass}`;

  const ring = document.createElement('div');
  const ringClass = nextSpinnerClass();
  ring.className = `qe-spinner-ring ${ringClass}`;
  const ringDeclarations = [`--qe-spinner-size: ${safeSize};`];
  let resolvedColor = safeColor;
  if (!resolvedColor && !target.isViewport
    && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const computed = window.getComputedStyle(target.host);
    if (computed && computed.color) resolvedColor = sanitizeCssValue(computed.color);
  }
  if (resolvedColor) ringDeclarations.push(`color: ${resolvedColor};`);
  if (safeOffsetX) ringDeclarations.push(`margin-left: ${safeOffsetX};`);
  if (safeOffsetY) ringDeclarations.push(`margin-top: ${safeOffsetY};`);
  setSpinnerInstanceStyle(ringClass, ringDeclarations);

  wrapper.appendChild(ring);

  const overlayHost = getOverlayHost();
  if (overlayHost && typeof overlayHost.appendChild === 'function') {
    overlayHost.appendChild(wrapper);
  }

  let cleanupPosition = null;
  if (!target.isViewport && layerClass) {
    positionLayer(layerClass, target.host);
    const update = () => {
      if (wrapper.parentNode) positionLayer(layerClass, target.host);
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('scroll', update, true);
      window.addEventListener('resize', update);
      cleanupPosition = () => {
        window.removeEventListener('scroll', update, true);
        window.removeEventListener('resize', update);
      };
    }
  }

  let anim = null;
  if (typeof ring.animate === 'function') {
    anim = ring.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: SPIN_DURATION, iterations: Infinity, easing: 'linear' }
    );
  }

  const entry = { wrapper, anim, host: target.host, ringClass, layerClass, cleanupPosition };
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
