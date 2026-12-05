// src/commands/storage/getLocalStorage.js
import { warnMissing } from '../../core/diagnose.js';

export default {
  name: 'getLocalStorage',
  kind: 'source',
  capabilities: ['storage.read'],
  schema: ['string', 'string?'],
  resolve(ctx, [key, alias]) {
    const raw = localStorage.getItem(key);
    
    if (raw === null) {
      warnMissing('getLocalStorage', `key "${key}"`, {
        hint: 'localStorage key does not exist or was cleared',
      });
      if (alias) ctx.vars[alias] = undefined;
      return undefined;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }

    if (alias) ctx.vars[alias] = parsed;
    return parsed;
  },
};