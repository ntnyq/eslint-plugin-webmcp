# no-stale-tool-list

Read fresh lists in change handlers.

Recommended: **—**. Strict: **warn**. No automatic fix.

The browser replaces the array on a change. This check follows `const` aliases and destructuring into inline listeners attached to the same source. An intentionally saved previous list may need a local suppression.

## Incorrect

```js
const source = new ToolSource(window)
const { tools } = source
source.onchange = () => render(tools)
```

## Correct

```js
const source = new ToolSource(window)
source.onchange = () => render(source.tools)
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
