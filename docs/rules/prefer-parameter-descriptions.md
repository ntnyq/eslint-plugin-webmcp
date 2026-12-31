---
rule: prefer-parameter-descriptions
---

# prefer-parameter-descriptions

Describe statically known input parameters.

<RuleMeta />

Visits properties inside schema keywords, including nested and composed schemas. Requires a provided nonempty description where absence is provable. Dynamic descriptions, boolean schemas and `$ref`/`$dynamicRef` parameter objects are skipped. Branches that could be replaced by a `toJSON` serializer are skipped, while unaffected siblings are checked. A non-callable field such as `toJSON: typeof serialize` leaves the branch visible to the rule. Examples/default data are not traversed as schemas.

A statically known `description: undefined` is omitted from JSON and counts as missing. Likewise, `$ref: undefined` and `$dynamicRef: undefined` are omitted and do not exempt a parameter from description checks. Unknown references remain exempt.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    inputSchema: { properties: { query: { type: 'string' } } },
  },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: {
    inputSchema: {
      properties: { query: { type: 'string', description: 'Search keywords' } },
    },
  },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-parameter-descriptions": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
