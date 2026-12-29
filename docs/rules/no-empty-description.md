---
rule: no-empty-description
---

# no-empty-description

Require nonempty, non-whitespace tool descriptions.

<RuleMeta />

Empty strings and whitespace-only strings are warned. Whitespace trimming is a plugin quality policy. No language or minimum-length requirement is imposed.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { description: '  ' },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    description: 'Search the product catalog',
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-empty-description": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
