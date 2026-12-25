# no-immediate-tool-access

Wait for discovery before accessing tools.

Recommended: **—**. Strict: **warn**. No automatic fix.

The list starts empty. This rule checks array destructuring, numeric indexing and lookups such as find and at in the same synchronous block. Reading the length is allowed. An asynchronous boundary ends the check.

## Incorrect

```js
const source = new ToolSource(window)
const [tool] = source.tools
```

## Correct

```js
const source = new ToolSource(window)
source.onchange = () => render(source.tools[0])
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
