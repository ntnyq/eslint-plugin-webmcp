# Troubleshooting

## No diagnostics for a tool definition

Try the [minimal failing example](index.md#verify-the-setup) in the same file as the tool. If that example also passes, check the file selection and enabled rules.

```sh
pnpm exec eslint --print-config src/tool.ts
# or
pnpm exec oxlint --print-config src/tool.ts
```

Look for `webmcp/require-tool-properties` and `settings.webmcp.target`. If the example fails as expected, compare the original definition with these cases.

- A local binding named `window` or `toolManager` hides the browser global.
- An object passed to multiple functions can escape analysis. Try an inline object to isolate the cause.
- A factory imported from your own module needs a [wrapper setting](configuration.md#tool-definition-wrappers). Match the exported name even when the local import uses an alias.

See the [static analysis contract](../analysis.md#conservative-skips) for other skipped patterns.

## An API is reported as unsupported

Check the [target aliases](../targets.md#target-aliases) after upgrading. For example, code using `document.modelContext.getTools()` can pin `draft-2026-12-18` while migrating to `ToolSource`. For ESLint, scope each target to a separate set of files.

```js
import { createConfig } from 'eslint-plugin-webmcp'

export default [
  createConfig({ files: ['src/current/**/*.js'] }),
  createConfig({
    files: ['src/legacy/**/*.js'],
    target: 'draft-2026-12-18',
  }),
]
```

## Oxlint uses the default target or rule options

In Oxlint 1.97.0, keep `settings` at the top level and put rule options in `rules`. When overriding a preset, spread its existing rules before adding overrides. See the [Oxlint example](configuration.md#oxlint).

## ESLint reports a TypeScript parsing error

Inspect `languageOptions.parser` for the affected file. Install `@typescript-eslint/parser` and apply the [TypeScript configuration](configuration.md#eslint) to matching files. The plugin reads syntax and does not require a TypeScript project.
