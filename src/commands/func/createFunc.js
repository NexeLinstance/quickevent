// src/commands/func/createFunc.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Constants
// ------------------------
const FORBIDDEN_NAMES = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_NAME = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

// ------------------------
// Command
// ------------------------
export default {
  name: 'createFunc',
  kind: 'flow',
  schema: ['array', 'array'],

  // ------------------------
  // run
  // ------------------------
  async run(ctx, [argSpec, body]) {
    const funcName = ctx.attribute;
    if (!funcName) {
      diag('error', 'createFunc', 'must be used as an attribute name');
      throw new Error('createFunc must be used as an attribute name');
    }

    const args = [];
    if (Array.isArray(argSpec)) {
      for (const item of argSpec) {
        if (typeof item === 'string') {
          args.push({ name: item, default: undefined });
        } else if (item && typeof item === 'object') {
          for (const [k, v] of Object.entries(item)) {
            args.push({ name: k, default: v });
          }
        }
      }
    }

    // ------------------------
    // Validate arg names
    // ------------------------
    for (const arg of args) {
      if (!VALID_NAME.test(arg.name) || FORBIDDEN_NAMES.has(arg.name)) {
        diag('error', 'createFunc', `invalid argument name "${arg.name}"`);
        throw new Error(`createFunc: invalid argument name "${arg.name}"`);
      }
    }

    ctx.element._qeFunctions = ctx.element._qeFunctions || {};
    ctx.element._qeFunctions[funcName] = {
      args,
      body
    };

    diag('debug', 'createFunc', `defined "${funcName}"`, {
      argCount: args.length,
      bodyLength: Array.isArray(body) ? body.length : 0,
    });
  },
};