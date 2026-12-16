import { diag } from '../../core/diagnose.js';
import {
  createSocket,
  exposeSocket,
  getSockets,
  normalizeSocketUrl,
  validateSocketName,
} from './socketRegistry.js';

export default {
  name: 'webSocket',
  kind: 'effect',
  capabilities: ['network.websocket'],
  schema: ['string', 'string'],

  run(ctx, [url, name]) {
    const socketName = validateSocketName(name);
    const finalUrl = normalizeSocketUrl(url);
    const sockets = getSockets();
    const existing = sockets[socketName];

    if (existing && (existing.readyState === 0 || existing.readyState === 1)) {
      if (existing.url && existing.url !== finalUrl) {
        existing.close();
      } else {
        exposeSocket(socketName, existing, ctx);
        diag('debug', 'webSocket', `reusing "${socketName}"`, {
          url: finalUrl,
        });
        return existing;
      }
    }

    const socket = createSocket(finalUrl);
    exposeSocket(socketName, socket, ctx);
    diag('info', 'webSocket', `created "${socketName}"`, {
      url: finalUrl,
    });
    return socket;
  },
};
