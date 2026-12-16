import { createContext } from '../../core/context.js';
import { safeVarName } from '../../core/security.js';

export function getRoot() {
  return typeof window !== 'undefined' ? window : globalThis;
}

export function getSockets() {
  const root = getRoot();
  if (!root.QE || typeof root.QE !== 'object') root.QE = {};
  if (!root.QE.sockets || typeof root.QE.sockets !== 'object') {
    root.QE.sockets = Object.create(null);
  }
  return root.QE.sockets;
}

export function validateSocketName(name) {
  return safeVarName(name);
}

export function getSocket(name) {
  return getSockets()[name] ?? null;
}

export function exposeSocket(name, socket, ctx = null) {
  const root = getRoot();
  root[name] = socket;
  getSockets()[name] = socket;
  if (ctx?.vars) ctx.vars[name] = socket;
}

export function normalizeSocketUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('WebSocket URL must be a non-empty string.');
  }

  const value = url.trim();
  if (/^wss?:\/\//i.test(value)) return value;

  const root = getRoot();
  if (!root.location?.href) {
    throw new Error('WebSocket URL must start with ws:// or wss://.');
  }

  const resolved = new URL(value, root.location.href);
  if (resolved.protocol === 'http:') resolved.protocol = 'ws:';
  else if (resolved.protocol === 'https:') resolved.protocol = 'wss:';
  else if (resolved.protocol !== 'ws:' && resolved.protocol !== 'wss:') {
    throw new Error('WebSocket URL must use ws:// or wss://.');
  }
  return resolved.toString();
}

export function createSocket(url) {
  const root = getRoot();
  const WebSocketCtor = root.WebSocket ?? globalThis.WebSocket;
  if (typeof WebSocketCtor !== 'function') {
    throw new Error('WebSocket is not available in this environment.');
  }
  return new WebSocketCtor(url);
}

async function runSocketBody(body, ctx, vars, attribute) {
  const { runEffects } = await import('../../core/interpreter.js');
  const eventCtx = createContext({
    element: null,
    event: null,
    attribute,
    registry: ctx.registry,
    reporter: ctx.reporter,
  });
  Object.assign(eventCtx.vars, vars);
  await runEffects(body, eventCtx);
}

function tryParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function decodeMessage(data) {
  if (typeof data === 'string') {
    return { message: tryParseJson(data), messageText: data };
  }

  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    const text = await data.text();
    return { message: tryParseJson(text), messageText: text };
  }

  if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer) {
    const text = new TextDecoder().decode(data);
    return { message: tryParseJson(text), messageText: text };
  }

  if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(data)) {
    const text = new TextDecoder().decode(data);
    return { message: tryParseJson(text), messageText: text };
  }

  return { message: data, messageText: String(data) };
}

function reportAsync(promise, ctx, attribute) {
  promise.catch(err => {
    ctx.reporter.report(err, { element: null, attribute });
  });
}

export async function registerSocketEvent(ctx, eventName, rawArgs) {
  const [name, body] = rawArgs;

  if (typeof name !== 'string') {
    throw new Error('Socket event requires a socket name as the first argument.');
  }
  if (!Array.isArray(body)) {
    throw new Error('Socket event requires a command list as the second argument.');
  }

  const socketName = validateSocketName(name);
  const socket = getSocket(socketName);
  if (!socket) {
    throw new Error(
      `WebSocket "${socketName}" was not found. Create it first with ["webSocket", url, "${socketName}"].`
    );
  }

  const attribute = `socket${eventName[0].toUpperCase()}${eventName.slice(1)}`;
  const run = vars => runSocketBody(
    body,
    ctx,
    {
      [socketName]: socket,
      socket: {
        name: socketName,
        connection: socket,
        ...vars,
      },
    },
    attribute
  );

  socket.addEventListener(eventName, event => {
    if (eventName === 'open') {
      reportAsync(run({}), ctx, attribute);
      return;
    }

    if (eventName === 'message') {
      reportAsync(
        decodeMessage(event.data).then(({ message, messageText }) =>
          run({ message, messageText })
        ),
        ctx,
        attribute
      );
      return;
    }

    if (eventName === 'error') {
      reportAsync(
        run({
          error: event,
          errorMessage: event?.message || 'WebSocket error',
        }),
        ctx,
        attribute
      );
      return;
    }

    if (eventName === 'close') {
      reportAsync(
        run({
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
        }),
        ctx,
        attribute
      );
    }
  });

  if (eventName === 'open' && socket.readyState === 1) {
    await run({});
  }
}

export function createSocketEventCommand(name, eventName) {
  return {
    name,
    kind: 'flow',
    blocking: true,
    run(ctx, rawArgs) {
      return registerSocketEvent(ctx, eventName, rawArgs);
    },
  };
}
