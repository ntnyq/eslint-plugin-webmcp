---
rule: no-immediate-tool-access
---

# no-immediate-tool-access

Wait for discovery before accessing tools.

<RuleMeta />

The list starts empty. This rule checks array destructuring, numeric indexing and lookups such as find and at in the same synchronous block. Reading the length is allowed. An asynchronous boundary ends the check.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
const [tool] = source.tools
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = () => render(source.tools[0])
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-immediate-tool-access": "warn"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
