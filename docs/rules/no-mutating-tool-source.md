---
rule: no-mutating-tool-source
---

# no-mutating-tool-source

Preserve read-only attributes and frozen lists.

<RuleMeta />

`ToolSource` exposes read-only source and tools attributes. The frozen list also rejects writes, deletion and mutating array methods. Copy it before sorting. The separate no-mutating-discovered-tool rule covers handles.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.tools.sort(compare)
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
const sorted = [...source.tools].sort(compare)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-mutating-tool-source": "error"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
