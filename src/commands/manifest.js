// src/commands/manifest.js
import text from './text/index.js';
import html from './html/index.js';
import value from './value/index.js';
import classFx from './class/index.js';
import style from './style/index.js';
import attr from './attr/index.js';
import props from './props/index.js';
import util from './util/index.js';
import animate from './animate/index.js';
import flow from './flow/index.js';
import ajax from './ajax/index.js';
import cookie from './cookie/index.js';
import dialog from './dialog/index.js';
import modal from './modal/index.js';
import tick from './tick/index.js';
import func from './func/index.js';
import collapse from './collapse/index.js';
import getElement from './dom/getElement.js';
import setJson from './json/setJson.js';
import getJson from './json/getJson.js';
import storage from './storage/index.js';
import varCmd from './var/index.js';
import createFunc from './func/createFunc.js';
import callFunc from './func/callFunc.js';
import webSocket from './websocket/index.js';
import spinner from './spinner/index.js';

const allCommands = [
  ...text,
  ...html,
  ...value,
  ...classFx,
  ...style,
  ...attr,
  ...props,
  ...util,
  ...animate,
  ...flow,
  ...ajax,
  ...cookie,
  ...dialog,
  ...modal,
  ...tick,
  // ...func,
  ... [createFunc, callFunc],
  ...collapse,
  getElement,
    setJson,
  getJson,
  ...storage,
  ...varCmd,
  ...webSocket,
  ...spinner,
];


// const commands = allCommands.filter((cmd, i) => {
//   if (!cmd || typeof cmd !== 'object') {
//     console.error(`❌ Command at index ${i} is not an object:`, cmd);
//     return false;
//   }
//   if (typeof cmd.name !== 'string' || !cmd.name) {
//     console.error(`❌ Command at index ${i} has invalid name:`, cmd);
//     return false;
//   }
//   return true;
// });

// console.log(`✅ Loaded ${commands.length} valid commands out of ${allCommands.length}`);

export default allCommands;
