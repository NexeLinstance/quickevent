// src/core/security.js

export const RESERVED_VARS = new Set([
  'response', 'status_code', 'status_message', 'content_type', 'index', 'tick',
]);

const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

// Internal mutable state (validated on every change)
const _policy = {
  maxCallDepth: 32,
  allowedModuleOrigins: [],
};

// Public read-only view
export const policy = {
  get maxCallDepth() { return _policy.maxCallDepth; },
  get allowedModuleOrigins() { return [..._policy.allowedModuleOrigins]; },
};

export function configureSecurity(p = {}) {
  if (p.maxCallDepth != null) {
    if (!Number.isInteger(p.maxCallDepth) || p.maxCallDepth < 1 || p.maxCallDepth > 1000) {
      throw new Error('configureSecurity: maxCallDepth must be 1-1000');
    }
    _policy.maxCallDepth = p.maxCallDepth;
  }
  if (p.allowedModuleOrigins != null) {
    if (!Array.isArray(p.allowedModuleOrigins)) {
      throw new Error('configureSecurity: allowedModuleOrigins must be an array');
    }
    const cleaned = [];
    for (const o of p.allowedModuleOrigins) {
      try {
        const u = new URL(o);
        if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
        cleaned.push(u.origin);
      } catch { /* skip invalid */ }
    }
    _policy.allowedModuleOrigins = cleaned;
  }
}

export function safeVarName(name) {
  const n = String(name);
  if (!IDENT.test(n) || BAD_KEYS.has(n)) {
    throw new Error(`invalid variable name: ${n}`);
  }
  return n;
}

export function setVar(ctx, name, val, { allowReserved = false } = {}) {
  const n = safeVarName(name);
  if (!allowReserved && RESERVED_VARS.has(n)) {
    throw new Error(`reserved variable: ${n}`);
  }
  ctx.vars[n] = val;
}