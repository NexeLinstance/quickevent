// src/commands/text/getText.js
import { renderTemplate } from '../../expr/template.js';
import { queryWithDiag, warnMissing } from '../../core/diagnose.js';

export default {
  name: 'getText',
  kind: 'source',
  capabilities: ['dom.read'],
  schema: ['selector', 'string?', 'string?'],
  resolve(ctx, [selector, alias, expr]) {
    const els = queryWithDiag(ctx, selector, 'getText');
    if (!els.length) return undefined;

    const values = els.map(el => el.textContent).filter(v => v != null);
    if (!values.length) {
      warnMissing('getText', `textContent on "${selector}"`, { matched: els.length });
      return undefined;
    }

    const value = values.length === 1 ? values[0] : values;

    if (alias) ctx.vars[alias] = value;

    if (expr && typeof expr === 'string' && expr.includes('{')) {
      const result = renderTemplate(expr, ctx.vars);
      if (result.store) ctx.vars[result.store.key] = result.store.value;
      return result.value;
    }

    return value;
  },
};