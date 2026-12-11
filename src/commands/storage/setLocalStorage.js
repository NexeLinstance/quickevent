// src/commands/storage/setLocalStorage.js
import { diag, truncateValue } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'setLocalStorage',
  kind: 'effect',
  blocking: false,
  capabilities: ['storage.write'],
  schema: ['string', 'any'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [key, value]) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      diag('debug', 'setLocalStorage', `key="${key}"`, {
        size: serialized.length,
        preview: truncateValue(serialized),
      });
    } catch (err) {
      diag('error', 'setLocalStorage', `failed to store "${key}": ${err.message}`);
      throw new Error(`setLocalStorage: failed to store "${key}": ${err.message}`);
    }
  },
};