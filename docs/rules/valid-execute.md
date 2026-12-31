---
rule: valid-execute
---

# valid-execute

Reject definitely non-callable execute values.

<RuleMeta />

Only provably non-callable values are rejected. Synchronous functions, async functions and dynamic callbacks are accepted. [require-tool-properties](./require-tool-properties.md) handles explicit `undefined`.

An interpolated template produces a string even when its substitutions are unknown. Likewise, `typeof callback` produces a string and `!enabled` produces a boolean. The rule rejects these values without evaluating the callback.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ execute: false })
window.toolManager['register' + 'Tool']({ ['exe' + 'cute']: `run-${id}` })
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
