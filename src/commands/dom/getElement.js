// src/commands/dom/getElement.js
import { parseValue, serializeValue } from '../../core/parseValue.js';
import { queryWithDiag, diag, truncateValue } from '../../core/diagnose.js';

// ------------------------
// wrapValue: Deep Proxy for arrays/objects
// ------------------------
function wrapValue(value, onMutate) {
  if (value == null || typeof value !== 'object') return value;
  if (value.__qeWrapped) return value.__qeWrapped;

  const isArray = Array.isArray(value);

  const proxy = new Proxy(value, {
    get(target, prop) {
      const val = target[prop];
      if (typeof val === 'function' && isArray) {
        return (...args) => {
          const result = val.apply(target, args);
          onMutate();
          return result;
        };
      }
      if (typeof val === 'object' && val !== null) {
        return wrapValue(val, onMutate);
      }
      return val;
    },
    set(target, prop, newVal) {
      target[prop] = newVal;
      onMutate();
      return true;
    },
    deleteProperty(target, prop) {
      delete target[prop];
      onMutate();
      return true;
    },
  });

  Object.defineProperty(value, '__qeWrapped', { value: proxy, enumerable: false });
  return proxy;
}

// ------------------------
// getDataProxy
// ------------------------
function getDataProxy(el) {
  if (el.__qeDataProxy) return el.__qeDataProxy;

  const proxy = new Proxy({}, {
    get(target, prop) {
      if (typeof prop === 'symbol') return undefined;
      const kebab = String(prop).replace(/([A-Z])/g, '-$1').toLowerCase();
      const raw = el.getAttribute(`data-${kebab}`);
      if (raw === null) {
        // ------------------------
        // Removed diag for data-* not found (false positive)
        // ------------------------
        return undefined;
      }
      const parsed = parseValue(raw);
      return wrapValue(parsed, () => {
        el.setAttribute(`data-${kebab}`, serializeValue(parsed));
      });
    },
    // ... rest unchanged
  });

  Object.defineProperty(el, '__qeDataProxy', { value: proxy, enumerable: false });
  return proxy;
}

// ------------------------
// getElementProp
// ------------------------
function getElementProp(el, prop) {
  if (prop in el && prop !== 'data' && prop !== 'dataset') {
    return el[prop];
  }
  if (prop === 'data') {
    return getDataProxy(el);
  }
  
  const raw = el.getAttribute(prop);
  if (raw !== null) {
    const parsed = parseValue(raw);
    return wrapValue(parsed, () => {
      el.setAttribute(prop, serializeValue(parsed));
    });
  }
  
  const kebab = String(prop).replace(/([A-Z])/g, '-$1').toLowerCase();
  const dataAttr = el.getAttribute(`data-${kebab}`);
  if (dataAttr !== null) {
    const parsed = parseValue(dataAttr);
    return wrapValue(parsed, () => {
      el.setAttribute(`data-${kebab}`, serializeValue(parsed));
    });
  }

  return undefined;
}

// ------------------------
// setElementProp
// ------------------------
function setElementProp(el, prop, value) {
  if (prop in el && prop !== 'data' && prop !== 'dataset') {
    el[prop] = value;
    return;
  }
  
  if (value === true) {
    el.setAttribute(prop, '');
  } else if (value === false) {
    el.removeAttribute(prop);
  } else {
    el.setAttribute(prop, serializeValue(value));
  }
}

// ------------------------
// wrapElement
// ------------------------
function wrapElement(el) {
  if (el.__qeProxy) return el.__qeProxy;

  const proxy = new Proxy(el, {
    get(target, prop) {
      if (typeof prop === 'symbol') return target[prop];
      if (prop === 'data') return getDataProxy(target);
      if (prop in target && prop !== 'data' && prop !== 'dataset') {
        const val = target[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      }
      // ------------------------
      // Removed diag for property not found (false positive)
      // ------------------------
      return getElementProp(target, prop);
    },
    set(target, prop, value) {
      if (typeof prop === 'symbol') {
        target[prop] = value;
        return true;
      }
      if (prop in target && prop !== 'data' && prop !== 'dataset') {
        target[prop] = value;
        return true;
      }
      setElementProp(target, prop, value);
      return true;
    },
  });

  Object.defineProperty(el, '__qeProxy', { value: proxy, enumerable: false });
  return proxy;
}

// ------------------------
// wrapElementArray
// ------------------------
function wrapElementArray(elements) {
  if (elements.__qeWrappedArray) return elements.__qeWrappedArray;

  const proxy = new Proxy(elements, {
    get(target, prop) {
      if (typeof prop === 'symbol') return target[prop];
      if (typeof prop === 'string' && !isNaN(prop)) return target[prop];
      if (prop === 'length') return target.length;
      if (prop in Array.prototype && typeof target[prop] === 'function') return target[prop].bind(target);
      if (target.length > 0) return target[0][prop];
      return undefined;
    },
    set(target, prop, value) {
      if (typeof prop === 'symbol') {
        target[prop] = value;
        return true;
      }
      if (typeof prop === 'string' && !isNaN(prop)) {
        target[prop] = value;
        return true;
      }
      for (const el of target) {
        el[prop] = value;
      }
      return true;
    },
  });

  Object.defineProperty(elements, '__qeWrappedArray', { value: proxy, enumerable: false });
  return proxy;
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'getElement',
  kind: 'source',
  capabilities: ['dom.read'],
  schema: ['selector', 'string'],

  // ------------------------
  // resolve
  // ------------------------
  resolve(ctx, [selector, alias]) {
    const els = queryWithDiag(ctx, selector, 'getElement');
    if (!els.length) return undefined;

    const wrapped = els.map(wrapElement);
    const value = wrapped.length === 1 ? wrapped[0] : wrapElementArray(wrapped);

    if (alias) ctx.vars[alias] = value;
    return value;
  },
};