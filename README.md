<div align="center">

<img src="docs/public/logo.svg" width="96" height="96" alt="">

# eslint-plugin-webmcp

[![CI](https://github.com/ntnyq/eslint-plugin-webmcp/workflows/CI/badge.svg)](https://github.com/ntnyq/eslint-plugin-webmcp/actions)
[![NPM VERSION](https://img.shields.io/npm/v/eslint-plugin-webmcp.svg)](https://www.npmjs.com/package/eslint-plugin-webmcp)
[![LICENSE](https://img.shields.io/github/license/ntnyq/eslint-plugin-webmcp.svg)](https://github.com/ntnyq/eslint-plugin-webmcp/blob/main/LICENSE)

Conservative ESLint and Oxlint rules for browser WebMCP tool definitions and consumers. Includes **47 rules**, `recommended` and `strict` presets, dated API snapshots and two target aliases.

[Documentation](https://webmcp-plugin.ntnyq.dev/)

Requires Node.js `^22.13.0 || >=24.0.0`. ESM only. This initial implementation covers imperative JavaScript and TypeScript; it does not lint HTML or Vue templates.

</div>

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

For TypeScript with ESLint, [configure a parser](https://webmcp-plugin.ntnyq.dev/guide/configuration#eslint).

## Documentation

- [Getting started](https://webmcp-plugin.ntnyq.dev/guide/) covers installation and a first lint check.
- [Configuration](https://webmcp-plugin.ntnyq.dev/guide/configuration) explains `strict`, rule options and wrapper imports.
- [Rules](https://webmcp-plugin.ntnyq.dev/rules/) lists all 47 rules with preset severities and examples.
- [API targets](https://webmcp-plugin.ntnyq.dev/targets) compares `latest`, `chrome-latest` and dated snapshots. The default `latest` follows the newest draft supported by the installed plugin.
- [Tool registration and discovery](https://webmcp-plugin.ntnyq.dev/guide/tools) shows how to use `window.toolManager` and `ToolSource`.
- [Static analysis](https://webmcp-plugin.ntnyq.dev/analysis) describes recognized syntax and skipped cases.
- [Contributing](https://webmcp-plugin.ntnyq.dev/guide/contributing) covers local development, tests and package checks.

## License

[MIT](https://webmcp-plugin.ntnyq.dev/license) License © 2026-PRESENT [ntnyq](https://github.com/ntnyq)
