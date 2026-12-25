# max-schema-identifier-length

Limit schema identifier lengths.

Recommended: **—**. Strict: **—**. No automatic fix.

The `max` option defaults to 128 Unicode code points. Each property name, `required` entry and key of `$defs` or `definitions` is checked independently in supported input and output schemas. References are never fetched.

## Incorrect

```js
/* eslint webmcp/max-schema-identifier-length: ["warn", {"max":3}] */
window.toolManager.registerTool({
  naturalLanguageProperties: { inputSchema: { required: ['query'] } },
})
```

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

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
