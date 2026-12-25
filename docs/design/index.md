# Source structure

Follow a call to `window.toolManager.registerTool()` from the host configuration to a diagnostic.

## Host configuration

[The ESLint entry](https://github.com/ntnyq/eslint-plugin-webmcp/blob/main/src/index.ts) attaches flat configs to the plugin. [The Oxlint entry](https://github.com/ntnyq/eslint-plugin-webmcp/blob/main/src/oxlint.ts) supplies the package name in `jsPlugins`. Both use `src/utils/config.ts` to resolve the preset and the target.

## Target selection

`src/constants/profiles.ts` defines the fixed API profiles. A target determines which receiver exposes registration and where to read metadata. For example, the December 24 draft places the description inside `naturalLanguageProperties`. Compare [API targets](../targets.md) before changing a shared check.

## Static analysis

`src/utils/analysis/` resolves browser receivers, bindings and static values. For example, an unknown spread may provide a missing callback. The analyzer preserves that uncertainty so the rule can skip a speculative diagnostic. The [analysis contract](../analysis.md) explains which later writes and explicit properties remain visible.

## Rule diagnostics

`src/rules/index.ts` registers the rules. [require-tool-properties](../rules/require-tool-properties.md) reports a missing callback when the definition is known. The corresponding fixtures in `tests/rules/requireToolProperties.test.ts` exercise both hosts. The [contribution guide](../guide/contributing.md) describes how to add a rule and test its documentation.

See the [roadmap](roadmap.md) for deferred checks.
