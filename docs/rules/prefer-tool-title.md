---
rule: prefer-tool-title
---

# prefer-tool-title

Opt into human-readable tool titles.

<RuleMeta />

Optional product policy: require a provided title that is not known to be undefined, empty or whitespace-only. Dynamic localization functions satisfy presence. The native API does not require a title.

On the default target, this policy applies only inside a supplied `naturalLanguageProperties` dictionary.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { description: 'Search products' },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  naturalLanguageProperties: { title: 'Search products' },
})
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-tool-title": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
