// src/core/interpreter.js
import { resolveAll, resolveSourceArgs } from './resolver.js';
import { validateSafe } from './schema.js';
import { normalizeError } from './errors.js';
import { renderTemplate } from '../expr/template.js';
import { logger } from './logger.js';
import { beginCapture, endCapture, isCapturing, truncateValue } from './diagnose.js';

const reportStack = [];

export async function runEffects(effects, ctx) {
  await logger.ready();
  const isDev = logger.isDevMode();

  // Only the outermost runEffects owns the capture and the console group.
  // Nested bodies (if / for / callFunc) reuse the same collector.
  const ownsCapture = isDev && !isCapturing();
  const captured = ownsCapture ? beginCapture() : null;
  const report = isDev ? [] : null;
  if (report) reportStack.push(report);

  try {
    await runEffectsInner(effects, ctx, { isDev, captured, report, ownsCapture });
  } finally {
    if (report) {
      reportStack.pop();
      const parent = reportStack[reportStack.length - 1];
      if (parent) parent.push(...report);
    }
    if (ownsCapture) endCapture();
  }
}

async function runEffectsInner(effects, ctx, { isDev, captured, report, ownsCapture }) {
  const list = Array.isArray(effects[0]) ? effects : [effects];

  let pending = [];
  let needAwaitPrev = false;
  let prevPromise = null;

  const startTime = isDev ? performance.now() : 0;

  for (let i = 0; i < list.length; i++) {
    const effect = list[i];

    // ── Expression  ──────────────────────────────────
    if (typeof effect === 'string' && effect.includes('{')) {
      if (isDev) {
        report.push({ index: i, type: 'expression', code: effect, duration: 0, error: null });
      }
      const exprStart = isDev ? performance.now() : 0;
      try {
        const result = renderTemplate(effect, ctx.vars, ctx);
        if (result.store) {
          ctx.vars[result.store.key] = result.store.value;
        }
      } catch (err) {
        if (isDev && report.length) report[report.length - 1].error = err.message;
        if (!isDev) ctx.report(err, { command: { name: 'expression', index: i } });
      }
      if (isDev && report.length) {
        report[report.length - 1].duration = performance.now() - exprStart;
      }
      continue;
    }

    if (!Array.isArray(effect) || typeof effect[0] !== 'string') {
      const err = normalizeError(
        new Error('Command must be an array starting with a string name.'),
        { command: { name: String(effect?.[0]), index: i } }
      );
      if (isDev) {
        report.push({ index: i, type: 'invalid', code: String(effect), duration: 0, error: err.message });
      } else {
        ctx.report(err, { command: { name: String(effect?.[0]), index: i } });
      }
      continue;
    }

    const [name, ...rawArgs] = effect;
    const commandInfo = { name, index: i };

    if (isDev) {
      report.push({ index: i, type: 'command', name, args: rawArgs, duration: 0, error: null });
    }

    if (name === 'then') {
      needAwaitPrev = true;
      continue;
    }

    let desc;
    try {
      desc = ctx.registry.require(name);
    } catch (err) {
      if (isDev && report.length) report[report.length - 1].error = err.message;
      else ctx.report(err, { command: commandInfo });
      continue;
    }

    // ── wait: special case ─────────────────────────────────
    if (name === 'wait') {
      // 1) flush pending effects
      if (pending.length) {
        await Promise.all(pending);
        pending = [];
      }
      needAwaitPrev = false;

      // 2) resolve args
      let resolvedArgs;
      try {
        resolvedArgs = await resolveAll(rawArgs, ctx);
      } catch (err) {
        if (isDev && report.length) report[report.length - 1].error = err.message;
        else ctx.report(err, { command: commandInfo });
        continue;
      }

      // 3) schema validation
      if (desc.schema) {
        const schemaErr = validateSafe(name, desc.schema, resolvedArgs);
        if (schemaErr) {
          if (isDev && report.length) report[report.length - 1].error = schemaErr.message;
          else ctx.report(schemaErr, { command: commandInfo });
          continue;
        }
      }

      // 4) run + measure + capture error
      const cmdStart = isDev ? performance.now() : 0;
      try {
        await desc.run(ctx, resolvedArgs);
      } catch (err) {
        if (isDev && report.length) report[report.length - 1].error = err.message;
        else ctx.report(err, { command: commandInfo });
      }
      if (isDev && report.length) {
        report[report.length - 1].duration = performance.now() - cmdStart;
      }

      prevPromise = Promise.resolve();
      continue;
    }


    // ── flow ───────────────────────────────────────────────
    if (desc.kind === 'flow') {
      if (needAwaitPrev && prevPromise) {
        await prevPromise;
      }
      needAwaitPrev = false;

      const needsCopy = (name === 'for' || name === 'callFunc');
      
      const runBody = (body) => {
        const newCtx = needsCopy 
          ? { ...ctx, ifStack: [...ctx.ifStack], loopStack: [...ctx.loopStack] }
          : ctx;
        return runEffects(body, newCtx);
      };

      const cmdStart = isDev ? performance.now() : 0;
      const promise = (async () => {
        try {
          await desc.run(ctx, rawArgs, { runBody });
        } catch (err) {
          if (isDev && report.length) report[report.length - 1].error = err.message;
          else ctx.report(err, { command: commandInfo });
        }
      })();

      prevPromise = promise;
      await promise;
      if (isDev && report.length) {
        report[report.length - 1].duration = performance.now() - cmdStart;
      }
      continue;
    }

    // ── source ─────────────────────────────────────────────
    if (desc.kind === 'source') {
      let resolvedArgs;
      try {
        resolvedArgs = await resolveSourceArgs(rawArgs, ctx);
      } catch (err) {
        if (isDev && report.length) report[report.length - 1].error = err.message;
        else ctx.report(err, { command: commandInfo });
        continue;
      }

      if (desc.schema) {
        const schemaErr = validateSafe(name, desc.schema, resolvedArgs);
        if (schemaErr) {
          if (isDev && report.length) report[report.length - 1].error = schemaErr.message;
          else ctx.report(schemaErr, { command: commandInfo });
          continue;
        }
      }

      if (needAwaitPrev && prevPromise) {
        await prevPromise;
      }
      needAwaitPrev = false;

      const cmdStart = isDev ? performance.now() : 0;
      const promise = (async () => {
        try {
          await desc.resolve(ctx, resolvedArgs);
        } catch (err) {
          if (isDev && report.length) report[report.length - 1].error = err.message;
          else ctx.report(err, { command: commandInfo });
        }
      })();

      prevPromise = promise;
      await promise;
      if (isDev && report.length) {
        report[report.length - 1].duration = performance.now() - cmdStart;
      }
      continue;
    }

    // ── effect ─────────────────────────────────────────────
    let resolvedArgs;
    try {
      resolvedArgs = await resolveAll(rawArgs, ctx);
    } catch (err) {
      if (isDev && report.length) report[report.length - 1].error = err.message;
      else ctx.report(err, { command: commandInfo });
      continue;
    }

    if (desc.schema) {
      const schemaErr = validateSafe(name, desc.schema, resolvedArgs);
      if (schemaErr) {
        if (isDev && report.length) report[report.length - 1].error = schemaErr.message;
        else ctx.report(schemaErr, { command: commandInfo });
        continue;
      }
    }

    if (needAwaitPrev && prevPromise) {
      await prevPromise;
    }
    needAwaitPrev = false;

    const cmdStart = isDev ? performance.now() : 0;
    const promise = (async () => {
      try {
        const result = desc.run(ctx, resolvedArgs);
        if (result instanceof Promise) {
          await result;
        }
      } catch (err) {
        if (isDev && report.length) report[report.length - 1].error = err.message;
        else ctx.report(err, { command: commandInfo });
      }
    })();

    pending.push(promise);
    prevPromise = promise;
    if (isDev && report.length) {
      report[report.length - 1].duration = performance.now() - cmdStart;
    }
  }

  if (pending.length) {
    await Promise.all(pending);
  }

  if (isDev && ownsCapture && report.length) {
    const totalDuration = performance.now() - startTime;
    const hasError = report.some(r => r.error);
    const elInfo = ctx.element
      ? `<${ctx.element.tagName?.toLowerCase()}>${ctx.element.id ? `#${ctx.element.id}` : ''}${ctx.element.className ? `.${ctx.element.className.split(/\s+/).filter(Boolean).join('.')}` : ''}`
      : 'none';
    const title = `[QE] ${ctx.attribute || 'event'} on ${elInfo} (${totalDuration.toFixed(1)}ms)${hasError ? ' ❌' : ''}`;
    
    const color = hasError ? '#ef4444' : '#0ea5e9';
    
    console.groupCollapsed(`%c${title}`, `color:${color};font-weight:bold`);
    console.table(report);
    if (ctx.response) console.log('response:', ctx.response);
    console.groupEnd();
  }
}

export async function runEvent(effects, ctx) {
  await runEffects(effects, ctx);
}
