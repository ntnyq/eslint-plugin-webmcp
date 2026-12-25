# eslint-plugin-webmcp

[![CI](https://github.com/ntnyq/eslint-plugin-webmcp/workflows/CI/badge.svg)](https://github.com/ntnyq/eslint-plugin-webmcp/actions)
[![NPM VERSION](https://img.shields.io/npm/v/eslint-plugin-webmcp.svg)](https://www.npmjs.com/package/eslint-plugin-webmcp)
[![LICENSE](https://img.shields.io/github/license/ntnyq/eslint-plugin-webmcp.svg)](https://github.com/ntnyq/eslint-plugin-webmcp/blob/main/LICENSE)

Conservative ESLint and Oxlint rules for browser WebMCP tool definitions and consumers. Includes **41 rules**, `recommended` and `strict` presets, dated API snapshots and two target aliases.

Requires Node.js `^22.13.0 || >=24.0.0`. ESM only. This initial implementation covers imperative JavaScript and TypeScript; it does not lint HTML or Vue templates.

## Install

ESLint and Oxlint are optional peer dependencies. Install the host you use.

```sh
# Oxlint ^1.97.0
pnpm add -D oxlint@^1.97.0 eslint-plugin-webmcp
```

```sh
# ESLint 9 or 10
pnpm add -D eslint eslint-plugin-webmcp
```

For an unpublished checkout, run `pnpm install && pnpm build && pnpm pack` and install the generated tarball in the consuming project.

## Oxlint

Use the `/oxlint` entry in `oxlint.config.ts`. Both presets load the plugin through [Oxlint JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins). Oxlint parses JavaScript and TypeScript directly.

```ts
import { configs } from 'eslint-plugin-webmcp/oxlint'
import { defineConfig } from 'oxlint'

export default defineConfig(configs.recommended)
```

Use `configs.strict` for additional warnings. To select an API snapshot, replace the preset with a call to `createConfig`. It accepts `target` and `preset`. Select input files through Oxlint's CLI or config.

```ts
import { createConfig } from 'eslint-plugin-webmcp/oxlint'
import { defineConfig } from 'oxlint'

const webmcp = createConfig({
  target: 'chrome-latest',
  preset: 'strict',
})

export default defineConfig({
  ...webmcp,
  rules: {
    ...webmcp.rules,
    'webmcp/max-title-length': ['warn', { tool: 80 }],
  },
})
```

Keep `settings` at the top level. In Oxlint 1.97.0, loading a custom target through `extends` drops `settings.webmcp.target` and falls back to `latest`.

Oxlint 1.97.0 ignores the inline `/* eslint ... */` rule options in the length examples. Set these options in `rules` as shown above.

For individual rules in `.oxlintrc.json`, register the package root as the plugin.

```json
{
  "jsPlugins": ["eslint-plugin-webmcp"],
  "rules": {
    "webmcp/require-tool-properties": "error"
  }
}
```

## ESLint

```js
// eslint.config.mjs
import webmcp from 'eslint-plugin-webmcp'

export default [webmcp.configs.recommended]
```

The presets select JS/TS file extensions and never replace your parser or enable type services. Supply a parser when linting TypeScript:

```js
import parser from '@typescript-eslint/parser'
import webmcp from 'eslint-plugin-webmcp'

export default [
  webmcp.configs.recommended,
  {
    files: ['**/*.{ts,mts,cts,tsx}'],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]
```

Install `@typescript-eslint/parser` separately. This checkout tests typescript-eslint 8.77 with the TypeScript 6 compatibility API and uses TypeScript 7 for type checking. The development aliases `typescript` → `@typescript/typescript6` and `@typescript/native` → `typescript` follow the [official side-by-side installation guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0). Follow your parser's supported TypeScript range.

## API targets

Omit `target` or set it to `latest` to follow the newest WebMCP draft supported by the installed plugin. Use `chrome-latest` to follow the newest supported Chromium snapshot. Both aliases resolve locally and can change when you upgrade the plugin. To keep the same API contract across upgrades, choose a dated target. See [target aliases](docs/targets.md#target-aliases) for the current mappings.

```js
import { createConfig } from 'eslint-plugin-webmcp'

export default [
  createConfig({
    target: 'chrome-latest',
    preset: 'strict',
    files: ['src/**/*.{js,ts,tsx}'],
  }),
]
```

On `latest`, registration and readiness use `window.toolManager`. Discover tools with `new ToolSource(window).tools` and call `execute()` on a returned handle.

```js
await window.toolManager.registerTool({
  name: 'catalog.search',
  naturalLanguageProperties: {
    description: 'Search products by keyword',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Search keywords' } },
    },
    outputSchema: { type: 'array' },
  },
  execute: searchProducts,
})

const source = new ToolSource(window)
source.onchange = async () => {
  const tool = source.tools.find(item => item.name === 'catalog.search')
  if (tool) {
    await tool.execute({ query: 'keyboard' })
  }
}
```

Omit `naturalLanguageProperties` for tools intended only for other documents. When present, the dictionary requires `description`, `inputSchema` and `outputSchema`. To require browser agent access in selected files, enable [require-natural-language-properties](docs/rules/require-natural-language-properties.md). Both presets leave this policy off.

To keep the December 18 discovery API, use `createConfig({ target: 'draft-2026-12-18' })`. Projects migrating gradually can use separate targets for different file globs. See the [migration guide](docs/targets.md#draft-2026-12-24).

| Target                        | Execution                        | Input              | `outputSchema`       | `waitForToolsUntil` checks |
| ----------------------------- | -------------------------------- | ------------------ | -------------------- | -------------------------- |
| `draft-2026-12-24` (`latest`) | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `draft-2026-12-18`            | `tool.execute()`                 | Optional object    | Required in metadata | Yes                        |
| `draft-2026-12-10`            | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `chrome-2026-12-13`           | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `draft-2026-11-24`            | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `chrome-2026-11-26`           | `executeTool` with native handle | Optional object    | Optional             | Yes                        |
| `draft-2026-11-02`            | `executeTool` with dictionary    | Optional object    | Optional             | —                          |
| `chrome-2026-11-07`           | `executeTool` with native handle | Optional object    | Optional             | —                          |
| `draft-2026-10-13`            | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `chrome-2026-10-14`           | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `draft-2026-09-04`            | `executeTool` with dictionary    | Optional object    | Unsupported          | —                          |
| `chrome-2026-09-01`           | `executeTool` with dictionary    | Required JSON text | Unsupported          | —                          |

All snapshots use Promise-based registration and `options.signal` for unregistration. The default uses the `change` event on `ToolSource`. October through December 18 targets also support `annotations.debugging`, `toolactivated` and `toolcancel`. Optional object input defaults to `{}`. Chrome profiles are backed by fixed Chromium development commits; they do not claim that every Chrome release implements those snapshots. See [sources and snapshot details](docs/targets.md).

Manual configurations accept the same targets, for example `settings: { webmcp: { target: 'chrome-latest' } }`. Unknown targets, presets, invalid file lists and malformed wrapper settings produce configuration errors.

December targets check that `inputSchema` and `outputSchema` serialize to a JSON object or array. The December 24 draft uses structured clone for execution inputs and results when registration omits `naturalLanguageProperties`. The plugin inspects simple root `toJSON` returns without executing user code. See the [December migration notes](docs/targets.md#migrating-to-the-december-targets).

## Rules and presets

`recommended` enables API errors and the empty-description warning. Both presets report writes to read-only attributes of native `Tool` handles as errors. Targets returning `RegisteredTool` dictionaries skip this check.

`strict` adds warnings for duplicate registrations and misplaced event handlers alongside its metadata, option, origin and description checks. These warnings follow the selected [API target](docs/targets.md). See [upgrading presets](docs/targets.md#upgrading-presets) to retain previous diagnostics for legacy files.

On the December 24 target, both presets check construction, frozen lists, pre-aborted discovery signals and [execute result serialization](docs/rules/valid-execute-result.md). Strict also warns about [immediate access](docs/rules/no-immediate-tool-access.md), [captured lists](docs/rules/no-stale-tool-list.md) and [ineffective composition options](docs/rules/no-ineffective-composition-options.md).

Requiring discovery and execution signals, naming conventions, titles, length budgets and explicit hint values remains opt-in.

See the [complete rule table](docs/rules.md) for all 41 rules, defaults, examples and options. No rule automatically changes names, descriptions, callbacks, origins or registration lifetimes.

```js
import webmcp from 'eslint-plugin-webmcp'

export default [
  webmcp.configs.strict,
  {
    rules: {
      'webmcp/prefer-execution-signal': 'warn',
      'webmcp/prefer-tool-source-signal': 'warn',
      'webmcp/max-title-length': 'warn',
      'webmcp/max-schema-identifier-length': 'warn',
      'webmcp/max-description-length': ['warn', { tool: 750, schema: 500 }],
      'webmcp/valid-input-schema': [
        'error',
        { mode: 'json-schema', dialect: '2020-12' },
      ],
      'webmcp/valid-output-schema': [
        'error',
        { mode: 'json-schema', dialect: '2020-12' },
      ],
      'webmcp/tool-name-convention': [
        'warn',
        {
          style: 'dot-separated',
          segmentStyle: 'kebab-case',
          prefix: 'catalog.',
        },
      ],
      'webmcp/require-explicit-annotations': [
        'warn',
        {
          fields: ['effectHint', 'outputTrustHint', 'audienceHint'],
          allowUnknown: false,
        },
      ],
    },
  },
]
```

By default, `valid-input-schema` and `valid-output-schema` check only known platform boundary failures. The output rule applies to November and December targets. `require-tool-properties` checks required fields. Their opt-in JSON Schema mode validates the JSON representation against the 2020-12 meta-schema. It does not enforce object roots, closed properties or parameter descriptions, validate tool inputs or callback results at runtime, resolve remote references, or execute user code. Other explicitly declared dialects are skipped.

## Tool-definition wrappers

Recognize a project factory through its import binding, including renamed imports:

```js
export default [
  webmcp.configs.recommended,
  {
    settings: {
      webmcp: {
        wrappers: [
          {
            module: '@app/webmcp',
            imported: 'defineWebMcpTool',
            toolArgument: 0,
            kind: 'definition',
          },
        ],
      },
    },
  },
]
```

Only named imports are recognized. The selected target determines the definition shape, including nested metadata. Definition factories do not imply registration, cancellation or Promise semantics. Modules are never loaded by the analyzer.

## Analysis boundaries

The analyzer recognizes `window.toolManager`, `globalThis.toolManager` and the global `toolManager` on the default target. It checks `execute()` on handles traced to `ToolSource.tools` on this target. Direct `document`, `window.document` and `globalThis.document` receivers, static computed keys, optional chaining, TypeScript wrappers, and limited const aliases are supported. Local bindings that shadow platform globals are excluded. Unknown spreads and computed keys invalidate preceding fields; later explicit fields remain analyzable. Getters, setters and `__proto__` providers cause the object to be skipped.

Object aliases must have a single read in the same execution scope and no writes, exports or escapes. Shared definitions and cross-function objects are intentionally skipped. This favors useful, predictable diagnostics over speculative data flow. See [analysis details](docs/analysis.md) and the [remaining design roadmap](docs/roadmap.md).

## Development

```sh
pnpm install --frozen-lockfile
pnpm release:check
pnpm pack --dry-run
```

Rules use [oxlint-plugin-kit](https://github.com/ntnyq/oxlint-plugin-kit). The build bundles the helpers used by the rules. `pnpm test` runs each rule fixture through both `@typescript-eslint/rule-tester` and Oxlint's RuleTester with the same target, options and expected diagnostics.

`release:check` runs formatting, lint, type checks, RuleTester/integration tests, the declaration build and JS/TS smoke tests for both hosts using the built package. It does not publish the package.

## License

[MIT](./LICENSE) License © 2026-PRESENT [ntnyq](https://github.com/ntnyq)
