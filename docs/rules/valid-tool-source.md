# valid-tool-source

Construct ToolSource with a window.

Recommended: **error**. Strict: **error**. No automatic fix.

The first argument must be a `WindowProxy`. The rule recognizes local constructor aliases and skips unresolved arguments such as a frame reference.

## Incorrect

```js
new ToolSource(document)
```

## Correct

```js
new ToolSource(window)
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
