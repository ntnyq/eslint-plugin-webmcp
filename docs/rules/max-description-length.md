---
rule: max-description-length
---

# max-description-length

Apply configurable Unicode code-point budgets to descriptions.

<RuleMeta />

Optional code-point budgets, defaulting to tool 500 and parameter 150. These are configurable authoring limits, not browser or token limits. unit accepts codePoint. Surrogate pairs count as one code point. Parameter checks skip schema branches that could be replaced by a `toJSON` serializer, while unaffected siblings are checked. No text is truncated.

Set `{ tool: 750, schema: 500 }` to follow the December 24 recommendations. When supplied, `schema` replaces the input-only `parameter` limit and covers every visited description in input and supported output schemas, including roots, properties, definitions and alternatives. Omitting `schema` preserves the original parameter policy.

::: incorrect

## Incorrect

```js
/* eslint webmcp/max-description-length: ["warn", { "tool": 20 }] */
window.toolManager.registerTool({
  naturalLanguageProperties: {
    description: 'Search all products in the catalog',
  },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { description: 'Search products' },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/max-description-length": [
      "warn",
      {
        "tool": 500,
        "parameter": 150,
        "unit": "codePoint"
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
