// src/core/sanitize.js
import { logger } from './logger.js';

let purifier = null;

const PURIFY_CONFIG = {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span', 'div', 'pre', 'code'],
  ALLOWED_ATTR: ['href', 'title', 'target', 'class', 'id', 'rel'],
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'base', 'meta', 'link'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'onchange', 'onsubmit', 'srcdoc', 'formaction'],
  ALLOW_DATA_ATTR: false,  
  USE_PROFILES: { html: true },
  RETURN_TRUSTED_TYPE: false, 
};

const purifyPromise = (async () => {
  try {
    const mod = await import(new URL('./lib/purify.min.js', import.meta.url).href);
    purifier = mod.default || window.DOMPurify;
    logger.ready().then(() => logger.debug('DOMPurify loaded and ready.'));
    return purifier;
  } catch (err) {
    console.error('[QE] Failed to load DOMPurify:', err);
    return null;
  }
})();

export async function cleanHtml(html) {
  if (html == null) return '';
  const str = String(html);

  if (!purifier) await purifyPromise;

  if (!purifier) {
    console.warn('[QE] Security: DOMPurify is not available. HTML insertion blocked for safety.');
    return '';
  }

  return purifier.sanitize(str, PURIFY_CONFIG);
}
