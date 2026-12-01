// src/commands/storage/setLocalStorage.js

export default {
  name: 'setLocalStorage',
  kind: 'effect',
  blocking: false,
  capabilities: ['storage.write'],
  schema: ['string', 'any'],
  run(ctx, [key, value]) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (err) {
      throw new Error(`setLocalStorage: failed to store "${key}": ${err.message}`);
    }
  },
};