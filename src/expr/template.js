// src/expr/template.js
import { parse } from './parser.js';
import { evaluate } from './evaluator.js';
import { createError } from '../core/errors.js';

function errorMessage(err, expr) {
  if (err?.message) return err.message;
  if (err?.code) {
    return createError(err.code, { expr, position: err.position ?? err.pos }).message;
  }
  return String(err);
}

export function parseTemplate(str) {
  if (typeof str !== 'string') return [{ type: 'text', value: str }];
  if (!str.includes('{')) return [{ type: 'text', value: str }];

  const parts = [];
  let current = '';
  let i = 0;

  while (i < str.length) {
    if (str[i] === '{') {
      if (current) { parts.push({ type: 'text', value: current }); current = ''; }
      
      let depth = 1;
      let j = i + 1;
      while (j < str.length && depth > 0) {
        if (str[j] === '{') depth++;
        else if (str[j] === '}') depth--;
        j++;
      }

      if (depth > 0) {
        current += str.slice(i);
        break;
      }

      const expr = str.slice(i + 1, j - 1).trim();
      parts.push({ type: 'expr', value: expr });
      i = j;
      continue;
    }
    current += str[i];
    i++;
  }

  if (current) parts.push({ type: 'text', value: current });
  return parts;
}

export function renderTemplate(template, vars, ctx = {}) {
  const parts = parseTemplate(template);

  if (!parts.some(p => p.type === 'expr')) {
    return { value: template, store: null };
  }

  if (parts.length === 1 && parts[0].type === 'expr') {
    try {
      const ast = parse(parts[0].value);
      return evaluate(ast, vars, ctx);
    } catch (err) {
      // Only prepend context, do not duplicate "Available"
      throw new Error(`Template parse failed on "{${parts[0].value}}": ${errorMessage(err, parts[0].value)}`, { cause: err });
    }
  }

  let out = '';
  let lastStore = null;
  for (const p of parts) {
    if (p.type === 'text') { out += p.value; continue; }
    try {
      const ast = parse(p.value);
      const r = evaluate(ast, vars, ctx);
      if (r.store) { vars[r.store.key] = r.store.value; lastStore = r.store; }
      out += r.value == null ? '' : String(r.value);
    } catch (err) {
      // Only prepend context, do not duplicate "Available"
      throw new Error(`Template parse failed on "{${p.value}}": ${errorMessage(err, p.value)}`, { cause: err });
    }
  }
  return { value: out, store: lastStore };
}