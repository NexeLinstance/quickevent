// src/commands/value/getValue.js
import { renderTemplate } from '../../expr/template.js';
import { parseValue } from '../../core/parseValue.js';

export default {
  name: 'getValue',
  kind: 'source',
  capabilities: ['dom.read'],
  schema: ['selector', 'string?', 'string?'],
  resolve(ctx, [selector, alias, expr]) {
    const els = ctx.dom.query(selector);
    if (!els.length) return undefined;

    const rawValues = els.map(el => el.value).filter(v => v != null);
    if (!rawValues.length) return undefined;

    const values = rawValues.map(parseValue);
    const value = values.length === 1 ? values[0] : values;

    if (alias) ctx.vars[alias] = value;

    if (expr && typeof expr === 'string' && expr.includes('{')) {
      const result = renderTemplate(expr, ctx.vars, ctx);
      if (result.store) ctx.vars[result.store.key] = result.store.value;
      return result.value;
    }

    return value;
  },
};