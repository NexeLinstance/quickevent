# QuickEvent Node tests

This suite uses Node's built-in `node:test` and `node:assert` modules; it adds no test dependencies.

Run the entire suite with:

```sh
npm test
```

To run one section directly, pass its file to Node, for example:

```sh
node --test dev/node-tests/core/errors.test.js
```

The suite covers command behavior (including validation and security cases), core errors and diagnostics, registry and schema validation, context and resolution, expression parsing/evaluation, and delegated events. Lightweight DOM fakes cover browser behavior unavailable in Node.
