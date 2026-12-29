# Contributing

## Local setup

Use Node.js `^22.13.0 || >=24.0.0` and the pnpm version in the root `package.json`. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm release:check
pnpm pack --dry-run
```

Rules use [oxlint-plugin-kit](https://github.com/ntnyq/oxlint-plugin-kit). The build bundles the helpers used by the rules. `pnpm test` runs each rule fixture through both `@typescript-eslint/rule-tester` and Oxlint's RuleTester with the same target, options and expected diagnostics.

`release:check` runs formatting, lint, type checks, RuleTester/integration tests, the declaration build and JS/TS smoke tests for both hosts using the built package. It also builds the documentation site. It does not publish the package.

For an unpublished checkout, run `pnpm install && pnpm build && pnpm pack` and install the generated tarball in the consuming project.

## TypeScript toolchain

This checkout tests typescript-eslint 8.77 with the TypeScript 6 compatibility API and uses TypeScript 7 for type checking. The development aliases `typescript` → `@typescript/typescript6` and `@typescript/native` → `typescript` follow the [official side-by-side installation guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0).

## Add a rule

1. Implement the rule in `src/rules/<camelCaseName>.ts` and register its kebab-case ID in `src/rules/index.ts`. Choose the default severity for each preset.
2. Add valid and invalid fixtures in `tests/rules/<camelCaseName>.test.ts`. Assert message IDs and include cases for shadowed globals, unknown values and relevant target differences.
3. Add the preset severities to the [rule table](../rules/index.md) and create `docs/rules/<rule-id>.md`. Set `rule: <rule-id>` in the frontmatter and add `<RuleMeta />` after the summary. Place each heading (`## Incorrect` or `## Correct`) and its JavaScript fence together inside the matching `::: incorrect` or `::: correct` container. Twoslash displays diagnostics from the selected rule. Include a JSON `rules` object under `## Configuration` and `<RuleSources />` under `## Resources`. The documentation tests run the examples and check the presets, configuration and source links.
4. Review the [analysis contract](../analysis.md) and [target profiles](../targets.md) when changing shared behavior.

For a focused check, replace the example test path with your rule's test file.

```sh
pnpm test tests/rules/requireToolProperties.test.ts tests/documentation.test.ts
```

## Work on the documentation

The private `docs` workspace runs VitePress. Edit Markdown under `docs/` and update guide or design navigation in `docs/.vitepress/config.ts`. The rules sidebar lists the Markdown files in `docs/rules/` automatically.

```sh
pnpm docs:dev
pnpm docs:build
pnpm docs:preview
```

Preview serves the last build from `docs/.vitepress/dist/`. Rebuild after edits before checking the production output.
