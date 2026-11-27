// src/commands/util/blur.js

export default {
  name: 'blur',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.focus'],
  schema: ['selector'],
  run(ctx, [selector]) {
    const el = ctx.dom.query(selector)[0];
    if (el && typeof el.blur === 'function') {
      el.blur();
    }
  },
};