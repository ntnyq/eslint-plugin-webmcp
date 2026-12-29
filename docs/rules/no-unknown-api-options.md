---
rule: no-unknown-api-options
---

# no-unknown-api-options

Catch unrecognized or misplaced API options.

<RuleMeta />

On `latest`, the rule checks registration options (`exposedToOrigins`, `composedUnderAncestorOrigins`, `signal`), `ToolSource` options (`fromOrigins`, `signal`) and execution options (`signal`). Earlier targets use `exposedTo` and `signal` for registration and `fromOrigins` for discovery through `getTools()`. allowOptions permits custom fields. Unknown fields may be ignored by the browser.

On `chrome-2026-12-24`, the rule reports a second positional argument to `registerTool` once and skips uncertain argument spreads. [no-unknown-tool-properties](no-unknown-tool-properties.md) checks all inline fields. Use its `allowProperties` option for custom registration fields. Discovery and execution keep the same options as `latest`.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool(tool, { abortSignal: controller.signal })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool(tool, { signal: controller.signal })
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-unknown-api-options": [
      "warn",
      {
        "allowOptions": []
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
