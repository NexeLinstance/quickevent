// src/core/reporter.js
import { normalizeError } from './errors.js';
import { logger } from './logger.js';
import { formatElement, truncateValue, captureDiag } from './diagnose.js';

// ------------------------
// consoleSink
// ------------------------

export function consoleSink(error) {
  if (!logger.isDevMode()) return;

  const label = `[QE ${error.code}] ${error.phase}`;

  const details = {
    hint: error.hint ?? undefined,
    command: error.command
      ? `${error.command.name} (index ${error.command.index})`
      : undefined,
    element: error.element ? formatElement(error.element) : undefined,
    attribute: error.attribute ?? undefined,
    cause: error.cause ? truncateValue(error.cause?.message ?? error.cause) : undefined,
  };

  // Inside an event run → goes into the event's group
  if (captureDiag('error', label, error.message, details)) return;

  logger.error(`${label} — ${error.message}`);
  if (error.hint) logger.info(`  hint: ${error.hint}`);
  if (error.command) logger.info(`  command: "${error.command.name}" (index ${error.command.index})`);
  if (error.element) logger.info(`  element: ${formatElement(error.element)}`);
  if (error.attribute) logger.info(`  attribute: ${error.attribute}`);
  if (error.cause) logger.debug('  cause:', truncateValue(error.cause?.message ?? error.cause));
}


// ------------------------
// memorySink
// ------------------------
export function memorySink(error) {
  if (typeof window !== 'undefined') {
    window.__QE_ERRORS__ = window.__QE_ERRORS__ || [];
    window.__QE_ERRORS__.push(error);
  }
}

// ------------------------
// Reporter
// ------------------------
export class Reporter {
  constructor({ sinks = [consoleSink], dedupWindow = 3000, maxSeen = 1000 } = {}) {
    this.sinks = sinks;
    this.dedupWindow = dedupWindow;
    this.maxSeen = maxSeen;
    this._seen = new Map();
    this._reportCount = 0;
  }

  report(err, ctx = {}) {
    const qeError = normalizeError(err, ctx);

    if (this._isDuplicate(qeError)) return;

    for (const sink of this.sinks) {
      try {
        sink(qeError);
      } catch (sinkErr) {
        // Sink failures are silent in production
        if (logger.isDevMode()) {
          logger.warn('[QE] Sink failed:', sinkErr);
        }
      }
    }

    this._reportCount++;
    if (this._reportCount % 100 === 0 || this._seen.size > this.maxSeen) {
      this._cleanup();
    }
  }

  _isDuplicate(error) {
    const key = [
      error.code,
      error.command?.name ?? '',
      error.attribute ?? '',
      error.element?.id ?? '',
      error.element?.tagName ?? '',
    ].join('|');

    const now = Date.now();
    const last = this._seen.get(key);

    if (last != null && now - last < this.dedupWindow) {
      return true;
    }

    this._seen.set(key, now);
    return false;
  }

  _cleanup() {
    const cutoff = Date.now() - this.dedupWindow;
    for (const [key, timestamp] of this._seen) {
      if (timestamp < cutoff) {
        this._seen.delete(key);
      }
    }
  }

  clear() {
    this._seen.clear();
    this._reportCount = 0;
    if (typeof window !== 'undefined') {
      window.__QE_ERRORS__ = [];
    }
  }
}