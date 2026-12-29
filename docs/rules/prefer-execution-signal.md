---
rule: prefer-execution-signal
---

# prefer-execution-signal

Supply an AbortSignal when executing a tool so the caller can cancel it.

<RuleMeta />

Execution signals are optional. Enable this rule for projects that require cancellation support. It checks the second argument of `tool.execute(input, options)` on the December 18 draft and both December 24 targets and the third argument of `document.modelContext.executeTool(tool, input, options)` on earlier targets. Keep the required JSON text input on `chrome-2026-09-01`.

The rule reports omitted, null or undefined options, a known missing `signal` field and an explicit `signal: undefined`. It skips calls missing mandatory arguments and unknown options, including spreads that could supply a signal. [valid-abort-signal](valid-abort-signal.md) checks incompatible signal values.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (tool) await tool.execute()
}
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (tool) await tool.execute(undefined, { signal: AbortSignal.timeout(5000) })
}
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-execution-signal": "warn"
  }
}
```

This rule has no options.

See [handle recognition](../analysis.md#consumer-tool-arguments) and [API targets](../targets.md).

## Resources

<RuleSources />
