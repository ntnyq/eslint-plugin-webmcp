# no-unconstructible-webmcp-objects

Use browser-provided WebMCP instances.

Recommended: **error**. Strict: **error**. No automatic fix.

`Tool`, `ToolManager` and `ToolExecutionError` lack public constructors. Each check applies only to snapshots exposing that interface. Local classes and `instanceof` checks are allowed.

## Incorrect

```js
new ToolExecutionError()
```

## Correct

```js
if (error instanceof ToolExecutionError) console.error(error.cause)
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
