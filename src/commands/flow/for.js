// src/commands/flow/for.js
import { resolveArg } from '../../core/resolver.js';
import { safeVarName } from '../../core/security.js';
import { renderTemplate } from '../../expr/template.js';

export default {
  name: 'for',
  kind: 'flow',
  schema: ['any', 'any', 'array'],
  async run(ctx, [varSpec, sourceExpr, body], { runBody }) {
    const source = await resolveArg(sourceExpr, ctx);

    if (!Array.isArray(source) && (source == null || typeof source !== 'object')) {
      throw new Error('for: source must be an array or object');
    }

    let varNames;
    if (Array.isArray(varSpec)) {
      varNames = varSpec.map(s => safeVarName(String(s).trim())).filter(Boolean);
    } else {
      varNames = String(varSpec).split(',').map(s => safeVarName(s.trim())).filter(Boolean);
    }

    if (!varNames.length) throw new Error('for: no variable names');

    const isArray = Array.isArray(source);
    if (isArray && varNames.length !== 1) throw new Error('for: array requires 1 variable');
    if (!isArray && varNames.length !== 2) throw new Error('for: object requires 2 variables (key, value)');

    const saved = new Map();
    const saveVar = (name) => saved.set(name, {
      had: Object.prototype.hasOwnProperty.call(ctx.vars, name),
      value: ctx.vars[name],
    });

    for (const name of varNames) saveVar(name);
    saveVar('index');

    ctx.loopStack.push({});

    const runIteration = async () => {
      for (const item of body) {
        if (typeof item === 'string' && item.includes('{')) {
          const result = renderTemplate(item, ctx.vars, ctx);
          
          if (result.store) {
            // The evaluator already mutated the object if it was a Member.
            // If it was a DOM element, we need to manually set the attribute.
            const target = ctx.vars[varNames[0]];
            if (target instanceof Element) {
              target.setAttribute(result.store.key, result.store.value);
            }
          }
        } else if (Array.isArray(item)) {
          await runBody([item]);
        }
      }
    };

    try {
      if (isArray) {
        const name = varNames[0];
        for (let i = 0; i < source.length; i++) {
          ctx.vars[name] = source[i];
          ctx.vars.index = i;
          await runIteration();
        }
      } else {
        const [k, v] = varNames;
        const entries = Object.entries(source);
        for (let i = 0; i < entries.length; i++) {
          ctx.vars[k] = entries[i][0];
          ctx.vars[v] = entries[i][1];
          ctx.vars.index = i;
          await runIteration();
        }
      }
    } finally {
      ctx.loopStack.pop();
      for (const [name, prev] of saved.entries()) {
        if (prev.had) ctx.vars[name] = prev.value;
        else delete ctx.vars[name];
      }
    }
  },
};