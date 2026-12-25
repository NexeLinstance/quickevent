import { showSpinner, waitDelay } from './spinnerHelper.js';

export default {
  name: 'showSpiner',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.write'],
  schema: ['selector', 'string?', 'string?', 'string?', 'number?', 'any?', 'any?'],

  async run(ctx, [target, preset = 'ring', size = '1rem', color = null, delay = 0, offsetX = 0, offsetY = 0]) {
    await waitDelay(delay);
    showSpinner(ctx, target, preset, size, color, offsetX, offsetY);
  },
};
