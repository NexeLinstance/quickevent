// src/quickevent.js
import { version } from './version.js';
import './core/sanitize.js';
import { init } from './setup.js';
import { logger } from './core/logger.js';

// ------------------------
// Re-export public API
// ------------------------
export { version };
export { init };
export { logger };
export { Registry } from './core/registry.js';
export { Reporter, consoleSink, memorySink } from './core/reporter.js';
export { createContext, Scheduler } from './core/context.js';
export { configureSecurity, policy } from './core/security.js';
export { attachEvents } from './events/delegate.js';
export { parse as parseExpr } from './expr/parser.js';
export { evaluate as evaluateExpr } from './expr/evaluator.js';
export { renderTemplate } from './expr/template.js';

// ------------------------
// Default export
// ------------------------
let defaultInstance = null;

if (typeof window !== 'undefined') {
  queueMicrotask(() => {
    defaultInstance = window.QE ?? null;
  });
}

export default {
  get version() { return version; },
  get instance() { return defaultInstance; },
  get logger() { return logger; },
  init,
};

// ------------------------
// Startup banner (only in dev)
// ------------------------
logger.ready().then(() => {
  if (logger.isDevMode()) {
    console.log(
      `%c[QuickEvent] v${version} loaded.`,
      'color: #0f0; font-weight: bold;'
    );
  }
});