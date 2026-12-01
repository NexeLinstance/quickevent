// src/commands/storage/getLocalStorage.js

export default {
  name: 'getLocalStorage',
  kind: 'source',
  capabilities: ['storage.read'],
  schema: ['string', 'string?'],
  resolve(ctx, [key, alias]) {
    const raw = localStorage.getItem(key);
    
    if (raw === null) {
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