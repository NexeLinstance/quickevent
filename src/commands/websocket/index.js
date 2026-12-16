import webSocket from './webSocket.js';
import socketOpen from './socketOpen.js';
import socketMessage from './socketMessage.js';
import socketError from './socketError.js';
import socketClosed from './socketClosed.js';

export default [
  webSocket,
  socketOpen,
  socketMessage,
  socketError,
  socketClosed,
];
