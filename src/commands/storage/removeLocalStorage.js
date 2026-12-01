// src/commands/storage/removeLocalStorage.js

export default {
  name: 'removeLocalStorage',
  kind: 'effect',
  blocking: false,
  capabilities: ['storage.write'],
  schema: ['string?'],
  run(ctx, [key]) {
    try {
      if (key) {
        localStorage.removeItem(key);
      } else {
        localStorage.clear();
      }
    } catch (err) {
      throw new Error(`removeLocalStorage: failed to remove "${key ?? 'all'}": ${err.message}`);
    }
  },
};