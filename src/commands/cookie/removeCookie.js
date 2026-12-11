// src/commands/cookie/removeCookie.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// sanitizeToken
// ------------------------
function sanitizeToken(val, label) {
  const s = String(val);
  if (!/^[^;,\s\r\n\0]+$/.test(s)) {
    diag('error', 'removeCookie', `invalid ${label} value "${s}"`);
    throw new Error(`removeCookie: invalid ${label} value "${s}"`);
  }
  return s;
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'removeCookie',
  kind: 'effect',
  blocking: false,
  capabilities: ['browser.cookie'],
  schema: ['string?', 'object?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [key, options = {}]) {
    const path = sanitizeToken(options.path || '/', 'path');
    const domain = options.domain ? sanitizeToken(options.domain, 'domain') : '';

    const makeExpired = (cookieName) => {
      let s = `${cookieName}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; Path=${path}`;
      if (domain) s += `; Domain=${domain}`;
      if (window.location.protocol === 'https:') s += '; Secure';
      s += '; SameSite=Lax';
      document.cookie = s;
    };

    if (key) {
      makeExpired(encodeURIComponent(key));
      diag('debug', 'removeCookie', `key="${key}"`);
    } else {
      const cookies = document.cookie.split(';');
      let count = 0;
      for (const c of cookies) {
        const eq = c.indexOf('=');
        const name = (eq > -1 ? c.slice(0, eq) : c).trim();
        if (name) {
          makeExpired(name);
          count++;
        }
      }
      diag('debug', 'removeCookie', `cleared ${count} cookie(s)`);
    }
  },
};