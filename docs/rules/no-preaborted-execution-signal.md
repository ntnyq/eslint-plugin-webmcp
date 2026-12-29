---
rule: no-preaborted-execution-signal
---

# no-preaborted-execution-signal

Execute a tool with a live signal.

<RuleMeta />

An already aborted signal cancels execution immediately. This rule checks the second argument of `tool.execute(input, options)` and the third argument of historical `document.modelContext.executeTool(tool, input, options)`.

It recognizes `AbortSignal.abort()`, safe local aliases and a direct earlier `controller.abort()` statement in the same block as the controller declaration and execution. It skips conditional cancellation, escaped controllers and unknown options. [prefer-execution-signal](prefer-execution-signal.md) checks for omitted signals.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (!tool) return
  const controller = new AbortController()
  controller.abort()
  await tool.execute({}, { signal: controller.signal })
}
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (!tool) return
  const controller = new AbortController()
  await tool.execute({}, { signal: controller.signal })
}
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-preaborted-execution-signal": "error"
  }
}
```

This rule has no options.

See [static analysis](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
