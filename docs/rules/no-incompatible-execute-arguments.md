---
rule: no-incompatible-execute-arguments
---

# no-incompatible-execute-arguments

Use the execution input representation required by the target.

<RuleMeta />

Examples use the default `latest` target. Only `chrome-2026-09-01` requires JSON text and reports object or array syntax. `require-api-arguments` checks its required second argument. The December 18 draft and all `ToolSource` targets check the first argument of `tool.execute()` on [recognized Tool handles](../analysis.md#consumer-tool-arguments). All other targets check the second argument of `executeTool()`. Dynamic expressions are skipped.

December 10, 13 and 18 targets also report a known BigInt in the input object or array and a root `toJSON()` that returns a primitive. Targets with `ToolSource` permit BigInt inside structured-cloned inputs. A root `toJSON()` method returning a primitive fails both serialization modes. See [serialization limits](../analysis.md#json-serialization).

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (tool) await tool.execute({ toJSON: () => 'keyboard' })
}
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = async () => {
  const [tool] = source.tools
  if (tool) await tool.execute({ query: 'keyboard' })
}
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-incompatible-execute-arguments": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
