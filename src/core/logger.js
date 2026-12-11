// src/core/logger.js

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

const state = {
  devMode: false,
  level: 'info',
  ready: false,
  loading: true,
};

async function fetchConfig() {
  try {
    const res = await fetch('/nexelpy/quickevent/debug-mode', {
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') {
        if (data.dev_mode != null) state.devMode = Boolean(data.dev_mode);
        if (data.log_level && LEVELS[data.log_level] != null) state.level = data.log_level;
      }
    }
  } catch {
    // Endpoint unavailable — production mode
  }

  // Fallback
  if (!state.devMode && typeof window !== 'undefined' && window.QE_DEV_MODE != null) {
    state.devMode = Boolean(window.QE_DEV_MODE);
  } else if (!state.devMode && typeof document !== 'undefined') {
    const m = document.cookie.match(/(?:^|;\s*)dev_mode=([^;]*)/);
    if (m) state.devMode = m[1] === 'True' || m[1] === 'true';
  }

  state.loading = false;
  state.ready = true;
}

const configPromise = fetchConfig();

export const logger = {
  ready: () => configPromise,
  isDevMode() { return state.devMode; },
  isLoading() { return state.loading; },
  setDevMode(v) { state.devMode = Boolean(v); },
  setLevel(l) { if (LEVELS[l] != null) state.level = l; },
  getLevel() { return state.level; },

  // Internal gate: should this level be logged?
  _shouldLog(level) {
    if (state.loading) return false;
    if (!state.devMode) return false;
    if (level < LEVELS[state.level]) return false;
    return true;
  },

  debug(...args) {
    if (!this._shouldLog(LEVELS.debug)) return;
    console.debug('%c[QE:debug]', 'color:#888', ...args);
  },
  info(...args) {
    if (!this._shouldLog(LEVELS.info)) return;
    console.info('%c[QE:info]', 'color:#0ea5e9', ...args);
  },
  warn(...args) {
    if (!this._shouldLog(LEVELS.warn)) return;
    console.warn('%c[QE:warn]', 'color:#f59e0b', ...args);
  },
  error(...args) {
    if (!this._shouldLog(LEVELS.error)) return;
    console.error('%c[QE:error]', 'color:#ef4444;font-weight:bold', ...args);
  },
};