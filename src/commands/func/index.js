// src/commands/func/index.js
import createFunc from './createFunc.js';
import callFunc from './callFunc.js';

// ------------------------
// runFunc is excluded for now (security review pending)
// ------------------------
export default [createFunc, callFunc];