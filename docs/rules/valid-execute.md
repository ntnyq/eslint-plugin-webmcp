---
rule: valid-execute
---

# valid-execute

Reject definitely non-callable execute values.

<RuleMeta />

Only provably non-callable values are rejected. Synchronous functions, async functions and dynamic callbacks are accepted. Explicit undefined is owned by require-tool-properties.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ execute: false })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  execute() {
    return 'ok'
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/valid-execute": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
