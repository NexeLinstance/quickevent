// src/commands/flow/if.js
import { renderTemplate, parseTemplate } from '../../expr/template.js';
import { diag } from '../../core/diagnose.js';

// ------------------------
// buildCondition
// ------------------------
export function buildCondition(conditions, ctx) {
  if (typeof conditions === 'string') {
    return evaluateExpression(conditions, ctx);
  }

  if (!Array.isArray(conditions)) {
    throw new Error('if: condition must be a string or array');
  }

  const parts = [];
  for (const part of conditions) {
    if (part === 'and' || part === 'or') {
      parts.push({ type: 'op', value: part });
    } else if (typeof part === 'string') {
      parts.push({ type: 'cond', value: evaluateExpression(part, ctx) });
    } else if (Array.isArray(part)) {
      if (part.length === 1 && typeof part[0] === 'string') {
        parts.push({ type: 'cond', value: evaluateExpression(part[0], ctx) });
      } else {
        throw new Error('if: invalid nested condition');
      }
    } else {
      throw new Error('if: invalid condition part');
    }
  }

  let i = 1;
  while (i < parts.length) {
    if (parts[i].type === 'op' && parts[i].value === 'and') {
      const left = parts[i - 1].value;
      const right = parts[i + 1].value;
      parts.splice(i - 1, 3, { type: 'cond', value: left && right });
      i = 1;
    } else {
      i += 2;
    }
  }

  let result = parts.length ? parts[0].value : false;
  for (let j = 1; j < parts.length; j += 2) {
    if (parts[j].value === 'or') {
      result = result || parts[j + 1].value;
    }
  }

  return Boolean(result);
}

// ------------------------
// evaluateExpression
// ------------------------
function evaluateExpression(expr, ctx) {
  if (typeof expr !== 'string') return Boolean(expr);
  const trimmed = expr.trim();
  if (!trimmed) return false;

  const parts = parseTemplate(trimmed);
  const exprParts = parts.filter(part => part.type === 'expr');

  // A plain expression without braces: "{score > 100}" or "score > 100".
  if (!exprParts.length) {
    const result = renderTemplate(`{${trimmed}}`, ctx.vars);
    return Boolean(result.value);
  }

  // A single wrapped expression: "{score > 100}".
  if (parts.length === 1) {
    const result = renderTemplate(`{${parts[0].value}}`, ctx.vars);
    return Boolean(result.value);
  }

  // Mixed text and expressions, e.g. "{theme} == true". Substitute each
  // expression with a serialized literal so string comparisons stay valid,
  // then evaluate the resulting expression.
  let combined = '';
  for (const part of parts) {
    if (part.type === 'text') {
      combined += part.value;
    } else {
      const result = renderTemplate(`{${part.value}}`, ctx.vars);
      combined += JSON.stringify(result.value);
    }
  }

  const result = renderTemplate(`{${combined}}`, ctx.vars);
  return Boolean(result.value);
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'if',
  kind: 'flow',
  schema: ['any', 'array'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [conditions, body], { runBody }) {
    const frame = { ran: false, active: true };
    ctx.ifStack.push(frame);

    let ok;
    try {
      ok = buildCondition(conditions, ctx);
    } catch (err) {
      diag('error', 'if', `condition failed: ${err.message}`, {
        conditions,
      });
      ctx.ifStack.pop();
      throw err;
    }

    diag('debug', 'if', `condition evaluated to ${ok}`, {
      conditions,
    });

    if (ok) {
      frame.ran = true;
      await runBody(body);
    }
  },
};
