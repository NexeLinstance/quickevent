// src/commands/dialog/hideDialog.js
import { diag, formatElement } from '../../core/diagnose.js';
import { getDialogState, fadeOutDialog, unbindDialogAutoHide } from './dialogHelper.js';
import { deferHoverClose } from './hoverMenuHelper.js';

// ------------------------
// Command
// ------------------------
const hideDialog = {
  name: 'hideDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['selector', 'number?', 'number?'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [selector, _delay, duration = 150]) {
    if (deferHoverClose(ctx, selector, duration, hideDialog)) return;

    const dialog = ctx.dom.query(selector)[0];

    // ------------------------
    // Guard: no element
    // ------------------------
    if (!dialog) {
      diag('warn', 'hideDialog', `no element matched "${selector}"`);
      return;
    }

    // ------------------------
    // Guard: not open
    // ------------------------
    if (!dialog.open) {
      diag('debug', 'hideDialog', `"${selector}" is not open, ignored`);
      return;
    }

    const currentState = getDialogState(dialog);

    // ------------------------
    // Guard: already hiding
    // ------------------------
    if (currentState === 'hiding') {
      diag('debug', 'hideDialog', `"${selector}" is already hiding, ignored`);
      return;
    }

    diag('debug', 'hideDialog', `${formatElement(dialog)} state=${currentState}`);

    unbindDialogAutoHide(dialog);
    fadeOutDialog(dialog, duration, () => {});
  },
};

export default hideDialog;
