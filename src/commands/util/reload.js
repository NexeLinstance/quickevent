// src/commands/util/reload.js
import { diag } from '../../core/diagnose.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'reload',
  kind: 'effect',
  blocking: true,
  capabilities: ['nav.reload'],
  schema: [],

  // ------------------------
  // run
  // ------------------------
  run() {
    diag('info', 'reload', 'reloading page');
    location.reload();
  },
};