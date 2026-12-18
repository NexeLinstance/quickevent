import { hideSpinner, waitDelay } from './spinnerHelper.js';

export default {
  name: 'hideSpiner',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'number?'],

  async run(ctx, [target, delay = 0]) {
    await waitDelay(delay);
    hideSpinner(ctx, target);
  },
};
