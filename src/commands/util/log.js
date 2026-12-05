// src/commands/util/log.js
import { logger } from '../../core/logger.js';

// ------------------------
// Command
// ------------------------
export default {
  name: 'log',
  kind: 'effect',
  blocking: false,
  schema: ['any'],

  // ------------------------
  // run
  // ------------------------
  run(ctx, [value]) {
    logger.debug('[log]', value);
  },
};