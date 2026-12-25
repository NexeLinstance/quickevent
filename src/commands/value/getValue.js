// src/commands/value/getValue.js
import { renderTemplate } from '../../expr/template.js';
import { parseValue } from '../../core/parseValue.js';
import { queryWithDiag, warnMissing } from '../../core/diagnose.js';

export default {
  name: 'getValue',
  kind: 'source',
  capabilities: ['dom.read'],
  schema: ['selector', 'string?', 'string?'],
  resolve(ctx, [selector, alias, expr]) {
    const els = queryWithDiag(ctx, selector, 'getValue');
    if (!els.length) return undefined;

    const rawValues = els.map(el => {
      if (!el) return undefined;
      // Checkboxes expose their state through `.checked`; `.value` is just "on".
      if (el.type === 'checkbox') return el.checked;
      return el.value;
    }).filter(v => v != null);
    if (!rawValues.length) {
      warnMissing('getValue', `value on "${selector}"`, {
        matched: els.length,
        hint: 'Element is not an input/textarea/select, or has no value attribute',
      });
      return undefined;
    }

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
