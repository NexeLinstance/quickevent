// src/setup.js
import { Registry } from './core/registry.js';
import { Reporter, consoleSink } from './core/reporter.js';
import { attachEvents } from './events/delegate.js';
import manifest from './commands/manifest.js';
import { logger } from './core/logger.js';

export function init(options = {}) {
  const registry = new Registry(manifest);
  const reporter = new Reporter({
    sinks: options.sinks ?? [consoleSink],
    dedupWindow: options.dedupWindow ?? 3000,
  });

  attachEvents({ registry, reporter });

  const instance = {
    registry,
    reporter,
    logger,
    sockets: Object.create(null),
    version: options.version ?? null,
  };

  return instance;
}

if (typeof window !== 'undefined' && !window.QE) {
  window.QE = init();
  logger.ready().then(() => {
    logger.debug('[setup] QuickEvent initialized', {
      devMode: logger.isDevMode(),
      logLevel: logger.getLevel(),
    });
  });
}
