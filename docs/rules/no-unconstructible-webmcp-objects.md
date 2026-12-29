---
rule: no-unconstructible-webmcp-objects
---

# no-unconstructible-webmcp-objects

Use browser-provided WebMCP instances.

<RuleMeta />

`Tool`, `ToolManager` and `ToolExecutionError` lack public constructors. Each check applies only to snapshots exposing that interface. Local classes and `instanceof` checks are allowed.

::: incorrect

## Incorrect

```js
new ToolExecutionError()
```

:::

::: correct

## Correct

```js
if (error instanceof ToolExecutionError) console.error(error.cause)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-unconstructible-webmcp-objects": "error"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
