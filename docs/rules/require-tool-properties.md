---
rule: require-tool-properties
---

# require-tool-properties

Require the mandatory tool definition fields.

<RuleMeta />

The default requires `name` and `execute`. If supplied, `naturalLanguageProperties` must contain `description`, `inputSchema` and `outputSchema`. Earlier targets require `name`, `description` and `execute` at the top level. Explicit `undefined` counts as absent. Unknown or inherited properties are skipped.

Array literals and safely resolved const array aliases are checked for missing required fields too. Unknown array elements do not supply named dictionary members. Mutated, shared or escaped aliases remain unknown.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  name: 'search',
  execute: search,
  naturalLanguageProperties: { description: 'Search products' },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name: 'search',
  naturalLanguageProperties: {
    description: 'Search products',
    inputSchema: {},
    outputSchema: {},
  },
  execute: search,
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/require-tool-properties": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
