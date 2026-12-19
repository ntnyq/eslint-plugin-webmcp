# no-incompatible-execute-arguments

Use the execution input representation required by the target.

Recommended: **error**. Strict: **error**. No automatic fix.

Examples use the default `draft-2026-12-18` target. Only `chrome-2026-09-01` requires JSON text and reports object or array syntax. `require-api-arguments` checks its required second argument. The default checks the first argument of `tool.execute()` on [recognized Tool handles](../analysis.md#consumer-tool-arguments). All other targets check the second argument of `executeTool()`. Dynamic expressions are skipped.

December targets also report a known BigInt in the input object or array and a root `toJSON()` that returns a primitive. See [serialization limits](../analysis.md#json-serialization).

## Incorrect

```js
const [tool] = await document.modelContext.getTools()
await tool.execute({ toJSON: () => 'keyboard' })
```

## Correct

```js
const [tool] = await document.modelContext.getTools()
await tool.execute({ query: 'keyboard' })
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/no-incompatible-execute-arguments': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
