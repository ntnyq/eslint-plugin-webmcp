---
rule: max-schema-identifier-length
---

# max-schema-identifier-length

Limit schema identifier lengths.

<RuleMeta />

The `max` option defaults to 128 Unicode code points. Each property name, `required` entry and key of `$defs` or `definitions` is checked independently in supported input and output schemas. References are never fetched.

::: incorrect

## Incorrect

```js
/* eslint webmcp/max-schema-identifier-length: ["warn", {"max":3}] */
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { required: ['query'] } },
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name: 'search',
  execute,
  naturalLanguageProperties: {
    inputSchema: { properties: { id: {} }, required: ['id'] },
  },
})
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/max-schema-identifier-length": [
      "warn",
      {
        "max": 128
      }
    ]
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
