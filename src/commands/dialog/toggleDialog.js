// src/commands/dialog/toggleDialog.js
import { diag, formatElement } from '../../core/diagnose.js';
import { getDialogState } from './dialogHelper.js';
import showDialog from './showDialog.js';
import hideDialog from './hideDialog.js';

export default {
  name: 'toggleDialog',
  kind: 'effect',
  capabilities: ['dom.dialog'],
  schema: ['array', 'array?', 'number?', 'number?'],

  run(ctx, [dialogConfig, anchorConfig, delay, duration]) {
    const selector = dialogConfig?.[0];
    if (!selector) {
      diag('error', 'toggleDialog', 'missing dialog selector');
      return;
    }

    const dialog = ctx.dom.query(selector)[0];
    if (!dialog) {
      diag('error', 'toggleDialog', `no element matched "${selector}"`);
      return;
    }

    if (!(dialog instanceof HTMLDialogElement)) {
      diag('warn', 'toggleDialog', `"${selector}" is not a <dialog> element`, {
        element: formatElement(dialog),
      });
      return;
    }

    const state = getDialogState(dialog);
    if (dialog.open && state !== 'hiding') {
      diag('debug', 'toggleDialog', `${formatElement(dialog)} is open, hiding`);
      hideDialog.run(ctx, [selector, delay ?? 0, duration ?? 150]);
      return;
    }

    diag('debug', 'toggleDialog', `${formatElement(dialog)} is closed, showing`);
    showDialog.run(ctx, [dialogConfig, anchorConfig, delay, duration]);
  },
};
