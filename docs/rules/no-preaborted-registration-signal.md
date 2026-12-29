---
rule: no-preaborted-registration-signal
---

# no-preaborted-registration-signal

Avoid registering with an already-aborted signal.

<RuleMeta />

Recognizes direct AbortSignal.abort() and safe local const aliases of its result. The global identifier must be unshadowed. This release does not trace prior controller.abort() calls, branches or asynchronous cancellation. Execution signals are outside this registration rule.

On `chrome-latest`, the rule reads `signal` directly from the tool definition. The examples below use the draft target.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool(tool, { signal: AbortSignal.abort() })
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
    "webmcp/no-preaborted-registration-signal": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
