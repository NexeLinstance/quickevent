// src/commands/util/index.js
import wait from './wait.js';
import log from './log.js';
import redirect from './redirect.js';
import reload from './reload.js';
import scrollTo from './scrollTo.js';
import focus from './focus.js';
import copyClipboard from './copyClipboard.js';
import pasteClipboard from './pasteClipboard.js';
import debounce from './debounce.js'; 
import blur from './blur.js';

export default [
  wait,
  log,
  redirect,
  reload,
  scrollTo,
  focus,
  copyClipboard,
  pasteClipboard,
  debounce,
  blur,
];
