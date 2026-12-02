// src/core/logger.js

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

const state = {
  devMode: false,
  level: 'info',
  ready: false,
};

/**
 * Fetch config from the Nexelpy endpoint.
 * Falls back to window.QE_DEV_MODE or cookie if the endpoint is unavailable.
 */
async function fetchConfig() {
  // 1. Try endpoint first
  try {
    const res = await fetch('/nexelpy/config-json', {
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') {
        if (data.dev_mode != null) state.devMode = Boolean(data.dev_mode);
        if (data.log_level && LEVELS[data.log_level] != null) state.level = data.log_level;
        if (data.qe_debug != null) state.devMode = Boolean(data.qe_debug);
      }
      state.ready = true;
      return;
    }
  } catch {
    // Endpoint unavailable — fall through
  }

  // 2. Fallback: window.QE_DEV_MODE
  if (typeof window !== 'undefined' && window.QE_DEV_MODE != null) {
    state.devMode = Boolean(window.QE_DEV_MODE);
  } 
  // 3. Fallback: cookie dev_mode
  else if (typeof document !== 'undefined') {
    const m = document.cookie.match(/(?:^|;\s*)dev_mode=([^;]*)/);
    if (m) state.devMode = m[1] === 'True' || m[1] === 'true';
  }
  state.ready = true;
}

// Kick off the fetch immediately (non-blocking).
const configPromise = fetchConfig();

export const logger = {
  ready: () => configPromise,

  isDevMode() { return state.devMode; },
  setDevMode(v) { state.devMode = Boolean(v); },
  setLevel(l) { if (LEVELS[l] != null) state.level = l; },
  getLevel() { return state.level; },

  debug(...args) {
    if (state.devMode && LEVELS.debug >= LEVELS[state.level]) {
      console.debug('%c[QE:debug]', 'color:#888', ...args);
    }
  },
  info(...args) {
    if (LEVELS.info >= LEVELS[state.level]) {
      console.info('%c[QE:info]', 'color:#0ea5e9', ...args);
    }
  },
  warn(...args) {
    if (LEVELS.warn >= LEVELS[state.level]) {
      console.warn('%c[QE:warn]', 'color:#f59e0b', ...args);
    }
  },
  error(...args) {
    console.error('%c[QE:error]', 'color:#ef4444;font-weight:bold', ...args);
  },
};