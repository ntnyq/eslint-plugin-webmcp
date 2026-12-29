---
rule: valid-tool-source
---

# valid-tool-source

Construct ToolSource with a window.

<RuleMeta />

The first argument must be a `WindowProxy`. The rule recognizes local constructor aliases and skips unresolved arguments such as a frame reference.

::: incorrect

## Incorrect

```js
new ToolSource(document)
```

:::

::: correct

## Correct

```js
new ToolSource(window)
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/valid-tool-source": "error"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
