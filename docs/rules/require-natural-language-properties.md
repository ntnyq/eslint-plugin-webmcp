---
rule: require-natural-language-properties
---

# require-natural-language-properties

Require tool metadata for browser agent access.

<RuleMeta />

Enable this policy for tools intended for the browser agent. On the December 18 draft and both December 24 targets, omitting `naturalLanguageProperties` allows other documents to discover and call a tool without exposing it to the browser agent. The rule reports a known omission or an explicit `undefined` in registrations and configured definition wrappers. It skips unknown values, unresolved spreads and earlier targets.

Use `require-tool-properties` to validate the dictionary when present. It checks the three required members independently.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ name: 'search', execute: search })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name: 'search',
  naturalLanguageProperties: {
    description: 'Search the product catalog',
    inputSchema: { type: 'object' },
    outputSchema: { type: 'array' },
  },
  execute: search,
})
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/require-natural-language-properties": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
