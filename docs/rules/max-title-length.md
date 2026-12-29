---
rule: max-title-length
---

# max-title-length

Limit tool and schema titles.

<RuleMeta />

The `tool` and `schema` options each default to 128 Unicode code points. The rule covers root and nested titles in supported input and output schemas. It skips branches with possible custom serializers.

::: incorrect

## Incorrect

```js
/* eslint webmcp/max-title-length: ["warn", {"schema":3,"tool":5}] */
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { title: 'Query' } },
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
    title: 'Find',
    inputSchema: { title: 'ID' },
  },
})
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/max-title-length": [
      "warn",
      {
        "tool": 128,
        "schema": 128
      }
    ]
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
