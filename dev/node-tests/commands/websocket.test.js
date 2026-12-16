import test from 'node:test';
import assert from 'node:assert/strict';
import { runEffects } from '../../../src/core/interpreter.js';
import { createContext } from '../../../src/core/context.js';
import { Registry } from '../../../src/core/registry.js';
import webSocketCommands from '../../../src/commands/websocket/index.js';
import socketMessage from '../../../src/commands/websocket/socketMessage.js';

class FakeWebSocket {
  static instances = [];

  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.listeners = new Map();
    this.sent = [];
    FakeWebSocket.instances.push(this);
  }

  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(listener);
  }

  emit(type, event = {}) {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }

  send(data) {
    this.sent.push(data);
  }

  close(code = 1000, reason = '') {
    this.readyState = 3;
    this.emit('close', { code, reason, wasClean: true });
  }
}

function installWindow() {
  const hadWindow = Object.hasOwn(globalThis, 'window');
  const previousWindow = globalThis.window;
  const window = {
    location: { href: 'http://127.0.0.1:8000/page' },
    QE: { sockets: Object.create(null) },
    WebSocket: FakeWebSocket,
  };
  globalThis.window = window;
  FakeWebSocket.instances = [];
  return {
    window,
    restore() {
      if (hadWindow) globalThis.window = previousWindow;
      else delete globalThis.window;
    },
  };
}

function setup() {
  const seen = [];
  const record = {
    name: 'record',
    kind: 'effect',
    run(ctx) {
      seen.push({ ...ctx.vars });
    },
  };
  const registry = new Registry([...webSocketCommands, record]);
  const ctx = createContext({ registry });
  return { ctx, seen };
}

const tick = () => new Promise(resolve => setImmediate(resolve));

test('webSocket creates a connection and exposes it globally by name', async () => {
  const env = installWindow();
  try {
    const { ctx } = setup();
    await runEffects([
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
    ], ctx);

    const socket = env.window.chat;
    assert.ok(socket instanceof FakeWebSocket);
    assert.equal(socket.url, 'ws://127.0.0.1:8000/ws/chat');
    assert.equal(env.window.QE.sockets.chat, socket);
    assert.equal(ctx.vars.chat, socket);
  } finally {
    env.restore();
  }
});

test('webSocket reuses an open or connecting connection with the same name and URL', async () => {
  const env = installWindow();
  try {
    const { ctx } = setup();
    await runEffects([
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
    ], ctx);

    assert.equal(FakeWebSocket.instances.length, 1);
  } finally {
    env.restore();
  }
});

test('webSocket resolves relative URLs to ws or wss based on the page protocol', async () => {
  const env = installWindow();
  try {
    const { ctx } = setup();
    await runEffects([
      ['webSocket', '/ws/chat', 'chat'],
    ], ctx);

    assert.equal(env.window.chat.url, 'ws://127.0.0.1:8000/ws/chat');

    env.window.location.href = 'https://example.com/page';
    await runEffects([
      ['webSocket', '/ws/secure', 'secure'],
    ], ctx);

    assert.equal(env.window.secure.url, 'wss://example.com/ws/secure');
  } finally {
    env.restore();
  }
});

test('socketOpen and socketMessage run their command bodies with event variables', async () => {
  const env = installWindow();
  try {
    const { ctx, seen } = setup();
    await runEffects([
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
      ['socketOpen', 'chat', [['record']]],
      ['socketMessage', 'chat', [['record']]],
    ], ctx);

    const socket = env.window.chat;
    socket.readyState = 1;
    socket.emit('open', {});
    socket.emit('message', { data: '{"text":"hello"}' });
    await tick();
    await tick();

    assert.equal(seen.length, 2);
    assert.equal(seen[0].socket.name, 'chat');
    assert.equal(seen[0].socket.connection, socket);
    assert.equal(seen[0].chat, socket);
    assert.deepEqual(seen[1].socket.message, { text: 'hello' });
    assert.equal(seen[1].socket.messageText, '{"text":"hello"}');
    assert.equal(seen[1].socket.name, 'chat');
    assert.equal(seen[1].socket.connection, socket);
  } finally {
    env.restore();
  }
});

test('socketOpen runs immediately when the connection is already open', async () => {
  const env = installWindow();
  try {
    const { ctx, seen } = setup();
    await runEffects([
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
    ], ctx);

    env.window.chat.readyState = 1;
    await runEffects([
      ['socketOpen', 'chat', [['record']]],
    ], ctx);

    assert.equal(seen.length, 1);
    assert.equal(seen[0].socket.name, 'chat');
    assert.equal(seen[0].socket.connection, env.window.chat);
  } finally {
    env.restore();
  }
});

test('socketError and socketClosed expose error and close details', async () => {
  const env = installWindow();
  try {
    const { ctx, seen } = setup();
    await runEffects([
      ['webSocket', 'ws://127.0.0.1:8000/ws/chat', 'chat'],
      ['socketError', 'chat', [['record']]],
      ['socketClosed', 'chat', [['record']]],
    ], ctx);

    const socket = env.window.chat;
    socket.emit('error', { message: 'connection failed' });
    socket.emit('close', { code: 1006, reason: 'lost', wasClean: false });
    await tick();
    await tick();

    assert.equal(seen[0].socket.errorMessage, 'connection failed');
    assert.equal(seen[1].socket.code, 1006);
    assert.equal(seen[1].socket.reason, 'lost');
    assert.equal(seen[1].socket.wasClean, false);
  } finally {
    env.restore();
  }
});

test('socket event commands explain when the named socket does not exist', async () => {
  const env = installWindow();
  try {
    const { ctx } = setup();
    await assert.rejects(
      socketMessage.run(ctx, ['missing', [['record']]]),
      /WebSocket "missing" was not found/
    );
  } finally {
    env.restore();
  }
});
