# Getting started

Conservative ESLint and Oxlint rules for browser WebMCP tool definitions and consumers. Includes **46 rules**, `recommended` and `strict` presets, dated API snapshots and two target aliases.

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

## Oxlint

Use the `/oxlint` entry in `oxlint.config.ts`. Both presets load the plugin through [Oxlint JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins). Oxlint parses JavaScript and TypeScript directly.

```ts
import { configs } from 'eslint-plugin-webmcp/oxlint'
import { defineConfig } from 'oxlint'

export default defineConfig(configs.recommended)
```

## ESLint

```js
// eslint.config.mjs
import webmcp from 'eslint-plugin-webmcp'

export default [webmcp.configs.recommended]
```

For TypeScript files in ESLint, [configure a parser](configuration.md#eslint).

## Verify the setup

Save this example as `tool.js` in your project.

```js
window.toolManager.registerTool({ name: 'catalog.search' })
```

Run the command for your host.

```sh
pnpm exec oxlint tool.js
# or
pnpm exec eslint tool.js
```

With the default preset, [require-tool-properties](../rules/require-tool-properties.md) reports the missing `execute` callback. Add the callback and run the same command again.

```js
window.toolManager.registerTool({
  name: 'catalog.search',
  execute: searchProducts,
})
```

Here `searchProducts` refers to your application’s search function. For browser agent access, [add metadata and discover the tool](tools.md). If your code uses `document.modelContext`, [select the matching API target](../targets.md).
