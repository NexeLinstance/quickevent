// src/commands/util/redirect.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'redirect',
  kind: 'effect',
  blocking: true,
  capabilities: ['nav.redirect'],
  schema: ['string'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [url]) {
    const target = String(url).trim();
    
    diag('debug', 'redirect', `target: "${target}"`);

    // ------------------------
    // Guard: unsafe scheme
    // ------------------------
    if (/^(javascript|data|vbscript):/i.test(target)) {
      diag('error', 'redirect', `blocked unsafe scheme: ${target.slice(0, 50)}`);
      throw new Error('redirect: blocked unsafe scheme');
    }

    try {
      const parsed = new URL(target, window.location.href);

      // ------------------------
      // Guard: unsafe protocol
      // ------------------------
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        diag('error', 'redirect', `blocked protocol: ${parsed.protocol}`);
        throw new Error(`redirect: blocked protocol ${parsed.protocol}`);
      }

      diag('info', 'redirect', `→ ${parsed.href}`);
      window.location.assign(parsed.href);
    } catch (err) {
      diag('error', 'redirect', `invalid URL: "${target}"`, { error: err.message });
      throw new Error(`redirect: invalid URL or unsafe protocol`);
    }
  },
};