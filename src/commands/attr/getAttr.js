// src/commands/attr/getAttr.js
import { renderTemplate } from '../../expr/template.js';
import { parseValue } from '../../core/parseValue.js';
import { diag, queryWithDiag, attrMiss } from '../../core/diagnose.js';

function splitKeyAndAlias(spec) {
  if (Array.isArray(spec)) {
    return { key: spec[0], alias: spec[1] ?? null };
  }
  if (typeof spec === 'string') {
    return { key: spec, alias: null };
  }
  return { key: null, alias: null };
}

export default {
  name: 'getAttr',
  kind: 'source',
  capabilities: ['dom.read'],
  async resolve(ctx, args) {
    const [selector, spec, maybeExpr] = args;

    const { key, alias: specAlias } = splitKeyAndAlias(spec);
    if (!key) {
      diag('error', 'getAttr', 'missing attribute key', { args });
      return undefined;
    }

    let alias = specAlias;
    let expr = null;

    if (typeof maybeExpr === 'string' && maybeExpr.includes('{')) {
      expr = maybeExpr;
    } else if (typeof maybeExpr === 'string') {
      if (alias == null) alias = maybeExpr;
      else expr = maybeExpr;
    }

    let els;
    if (selector instanceof Element) {
      els = [selector];
    } else {
      els = queryWithDiag(ctx, selector, 'getAttr');
    }
    if (!els.length) return undefined;

    const rawValues = els.map(el => el.getAttribute(key)).filter(v => v != null);
    if (!rawValues.length) {
      attrMiss('getAttr', selector, key, els.length);
      return undefined;
    }

    const values = rawValues.map(parseValue);
    const value = values.length === 1 ? values[0] : values;

    if (alias) ctx.vars[alias] = value;

    if (expr) {
      const result = renderTemplate(expr, ctx.vars, ctx);
      if (result.store) ctx.vars[result.store.key] = result.store.value;
      return result.value;
    }

    return value;
  },
};