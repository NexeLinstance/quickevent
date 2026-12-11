// src/commands/json/getJson.js
import { warnMissing } from '../../core/diagnose.js';

export default {
  name: 'getJson',
  kind: 'source',
  capabilities: ['dom.read'],
  schema: ['selector', 'string', 'string?'],
  resolve(ctx, [selector, name, alias]) {
    const key = `data-json-${name}`;
    const el = ctx.dom.query(selector)[0];
    
    if (!el) {
      warnMissing('getJson', `selector "${selector}"`, { matched: 0 });
      return undefined;
    }

    const jsonString = el.getAttribute(key);
    if (!jsonString) {
      warnMissing('getJson', `attribute "${key}"`, {
        selector,
        hint: 'No JSON data stored. Did you call setJson first?',
      });
      return undefined;
    }

    let parsedData;
    try {
      parsedData = JSON.parse(jsonString);
    } catch (e) {
      throw new Error(`getJson: Invalid JSON stored in ${key}`);
    }

    if (alias) ctx.vars[alias] = parsedData;
    return parsedData;
  },
};