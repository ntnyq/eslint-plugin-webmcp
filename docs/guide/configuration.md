# Configuration

Start with the [recommended preset](index.md). Both hosts use the same rule IDs and API targets.

## Oxlint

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

Install `@typescript-eslint/parser` separately. Follow your parser's supported TypeScript range.

## API targets

Omit `target` or set it to `latest` to follow the newest WebMCP draft supported by the installed plugin. Use `chrome-latest` to follow the newest supported Chromium snapshot. Both aliases resolve locally and can change when you upgrade the plugin. To keep the same API contract across upgrades, choose a dated target. See [target aliases](../targets.md#target-aliases) for the current mappings.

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

Manual configurations accept the same targets, for example `settings: { webmcp: { target: 'chrome-latest' } }`. Unknown targets, presets, invalid file lists and malformed wrapper settings produce configuration errors.

## Rules and presets

`recommended` enables API errors and the empty-description warning. Both presets report writes to read-only attributes of native `Tool` handles as errors. Targets returning `RegisteredTool` dictionaries skip this check.

`strict` adds warnings for duplicate registrations and misplaced event handlers alongside its metadata, option, origin and description checks. These warnings follow the selected [API target](../targets.md). See [upgrading presets](../targets.md#upgrading-presets) to retain previous diagnostics for legacy files.

On `latest` and `chrome-latest`, both presets report [ignored registration options](../rules/no-ignored-registration-options.md) as an error. Pass registration options directly on the tool definition.

On all `ToolSource` targets, both presets check construction, frozen lists, pre-aborted discovery signals and [execute result serialization](../rules/valid-execute-result.md). Strict also warns about [immediate access](../rules/no-immediate-tool-access.md), [captured lists](../rules/no-stale-tool-list.md) and [ineffective composition options](../rules/no-ineffective-composition-options.md).

Both presets check [pre-aborted execution signals](../rules/no-preaborted-execution-signal.md). Strict also warns about [misplaced execution options](../rules/no-misplaced-execution-options.md), [misused readiness calls](../rules/no-misused-wait-for-tools-until.md) and [duplicate origins](../rules/no-duplicate-origins.md).

Requiring registration, discovery and execution signals, naming conventions, titles, length budgets and explicit hint values remains opt-in.

See the [complete rule table](../rules/index.md) for all 47 rules, defaults, examples and options. No rule automatically changes names, descriptions, callbacks, origins or registration lifetimes.

```js
import webmcp from 'eslint-plugin-webmcp'

export default [
  webmcp.configs.strict,
  {
    rules: {
      'webmcp/prefer-registration-signal': 'warn',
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

Match a factory by its module and named export. Renaming the import locally preserves the match.

```js
import webmcp from 'eslint-plugin-webmcp'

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
