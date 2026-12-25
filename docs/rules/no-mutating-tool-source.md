# no-mutating-tool-source

Preserve read-only attributes and frozen lists.

Recommended: **error**. Strict: **error**. No automatic fix.

`ToolSource` exposes read-only source and tools attributes. The frozen list also rejects writes, deletion and mutating array methods. Copy it before sorting. The separate no-mutating-discovered-tool rule covers handles.

## Incorrect

```js
const source = new ToolSource(window)
source.tools.sort(compare)
```

## Correct

```js
const source = new ToolSource(window)
const sorted = [...source.tools].sort(compare)
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
