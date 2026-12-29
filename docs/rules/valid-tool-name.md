---
rule: valid-tool-name
---

# valid-tool-name

Validate static tool names against the target API.

<RuleMeta />

Static strings must contain 1–128 ASCII letters, digits, underscores, hyphens or dots. Trailing line breaks are invalid. Non-string values are not implicitly converted by this analyzer.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ name: 'search products' })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({ name: 'catalog.search-products' })
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/valid-tool-name": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
