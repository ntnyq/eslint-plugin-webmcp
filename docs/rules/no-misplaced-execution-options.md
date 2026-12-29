---
rule: no-misplaced-execution-options
---

# no-misplaced-execution-options

Pass cancellation options after the tool input.

<RuleMeta />

On targets with `Tool.execute()`, a single argument supplies the input. The rule warns when the entire input is a known object whose only field is a native `signal`. It recognizes `AbortController` signals and the `AbortSignal.abort()`, `timeout()` and `any()` factories.

A tool can intentionally accept an input named `signal`. Check its contract before moving the field. Other input fields, unresolved spreads, unknown signal values, calls with a second argument and historical `executeTool()` calls are skipped.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (!tool) return
  const controller = new AbortController()
  await tool.execute({ signal: controller.signal })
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
  await tool.execute(undefined, { signal: controller.signal })
}
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-misplaced-execution-options": "warn"
  }
}
```

This rule has no options.

See [static analysis](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
