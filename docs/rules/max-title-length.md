# max-title-length

Limit tool and schema titles.

Recommended: **—**. Strict: **—**. No automatic fix.

The `tool` and `schema` options each default to 128 Unicode code points. The rule covers root and nested titles in supported input and output schemas. It skips branches with possible custom serializers.

## Incorrect

```js
/* eslint webmcp/max-title-length: ["warn", {"schema":3,"tool":5}] */
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { title: 'Query' } },
})
```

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

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
