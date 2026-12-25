const STYLE_ID = 'qe-spinner-styles';

let instanceCounter = 0;

const BASE_CSS = `
.qe-spinner-layer {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 9999;
}
.qe-spinner-viewport {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 999999;
}
.qe-spinner-ring {
  box-sizing: border-box;
  flex: 0 0 auto;
  width: var(--qe-spinner-size, 1rem);
  height: var(--qe-spinner-size, 1rem);
  border: max(2px, calc(var(--qe-spinner-size, 1rem) * 0.12)) solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
}
`;

const UNSAFE_CSS = /[;{}<>\r\n]/;
const instanceRules = new Map();

export function sanitizeCssValue(value) {
  if (value == null) return null;
  const str = String(value).trim();
  if (!str) return null;
  if (UNSAFE_CSS.test(str)) return null;
  if (/url\s*\(/i.test(str) || /expression\s*\(/i.test(str)) return null;
  return str;
}

function getStyleElement() {
  let el = null;
  if (typeof document.getElementById === 'function') {
    el = document.getElementById(STYLE_ID);
  }
  if (!el && typeof document.querySelector === 'function') {
    el = document.querySelector(`#${STYLE_ID}`);
  }
  if (el) return el;

  el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = BASE_CSS;
  const parent = document.head || document.documentElement || document.body;
  if (parent && typeof parent.appendChild === 'function') {
    parent.appendChild(el);
  }
  return el;
}

function renderStyleElement() {
  const styleEl = getStyleElement();
  const rules = [...instanceRules.entries()]
    .map(([className, declarations]) => `.${className} { ${declarations.join(' ')} }`)
    .join('\n');
  styleEl.textContent = rules ? `${BASE_CSS}\n${rules}` : BASE_CSS;
}

export function nextSpinnerClass() {
  instanceCounter += 1;
  return `qe-spinner-inst-${instanceCounter}`;
}

export function setSpinnerInstanceStyle(className, declarations = []) {
  instanceRules.set(className, declarations.filter(Boolean));
  renderStyleElement();
}

export function removeSpinnerInstanceStyle(className) {
  if (instanceRules.delete(className)) renderStyleElement();
}
