---
rule: no-stale-tool-list
---

# no-stale-tool-list

Read fresh lists in change handlers.

<RuleMeta />

The browser replaces the array on a change. This check follows `const` aliases and destructuring into inline listeners attached to the same source. An intentionally saved previous list may need a local suppression.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
const { tools } = source
source.onchange = () => render(tools)
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = () => render(source.tools)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-stale-tool-list": "warn"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
