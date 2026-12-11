// src/commands/cookie/setCookie.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Constants
// ------------------------
const SAMESITE_MAP = { lax: 'Lax', strict: 'Strict', none: 'None' };

// ------------------------
// sanitizeToken
// ------------------------
function sanitizeToken(val, label) {
  const s = String(val);
  if (!/^[^;,\s\r\n\0]+$/.test(s)) {
    diag('error', 'setCookie', `invalid ${label} value "${s}"`);
    throw new Error(`setCookie: invalid ${label} value "${s}"`);
  }
  return s;
}

// ------------------------
// Command
// ------------------------
export default {
  name: 'setCookie',
  kind: 'effect',
  blocking: false,
  capabilities: ['browser.cookie'],
  schema: ['string', 'string', 'object?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [key, value, options = {}]) {
    const opts = {
      max_age: 0,
      expires: 0,
      path: '/',
      domain: '',
      samesite: 'lax',
      partitioned: false,
      ...options
    };

    let cookieStr = `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;

    const maxAge = Number(opts.max_age);
    if (Number.isFinite(maxAge) && maxAge > 0) {
      cookieStr += `; Max-Age=${Math.floor(maxAge)}`;
    } 
    else if (opts.expires) {
      let d;
      if (typeof opts.expires === 'number' && Number.isFinite(opts.expires) && opts.expires > 0) {
        d = new Date(Date.now() + opts.expires * 1000);
      } else if (typeof opts.expires === 'string') {
        d = new Date(opts.expires);
      }
      if (d && !isNaN(d)) {
        cookieStr += `; Expires=${d.toUTCString()}`;
      } else {
        diag('error', 'setCookie', `invalid expires: ${opts.expires}`);
        throw new Error('setCookie: invalid expires');
      }
    }

    if (opts.path) cookieStr += `; Path=${sanitizeToken(opts.path, 'path')}`;
    if (opts.domain) cookieStr += `; Domain=${sanitizeToken(opts.domain, 'domain')}`;

    const ss = SAMESITE_MAP[String(opts.samesite || 'lax').toLowerCase()];
    if (!ss) {
      diag('error', 'setCookie', `invalid samesite: ${opts.samesite}`);
      throw new Error('setCookie: invalid samesite');
    }
    
    const explicitSecure = opts.secure === true || opts.secure === 'true';
    const secure = explicitSecure || window.location.protocol === 'https:' || ss === 'None' || opts.partitioned;
    if (secure) cookieStr += '; Secure';
    
    cookieStr += `; SameSite=${ss}`;
    if (opts.partitioned) cookieStr += '; Partitioned';

    document.cookie = cookieStr;
    diag('debug', 'setCookie', `key="${key}"`, {
      path: opts.path,
      samesite: ss,
      secure,
    });
  },
};