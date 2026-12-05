// src/commands/storage/removeLocalStorage.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'removeLocalStorage',
  kind: 'effect',
  blocking: false,
  capabilities: ['storage.write'],
  schema: ['string?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [key]) {
    try {
      if (key) {
        localStorage.removeItem(key);
        diag('debug', 'removeLocalStorage', `key="${key}"`);
      } else {
        localStorage.clear();
        diag('debug', 'removeLocalStorage', 'cleared all keys');
      }
    } catch (err) {
      diag('error', 'removeLocalStorage', `failed to remove "${key ?? 'all'}": ${err.message}`);
      throw new Error(`removeLocalStorage: failed to remove "${key ?? 'all'}": ${err.message}`);
    }
  },
};