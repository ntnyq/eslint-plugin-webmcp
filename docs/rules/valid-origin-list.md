# valid-origin-list

Validate known origin lists and absolute URL strings.

Recommended: **error**. Strict: **error**. No automatic fix.

Checks `exposedToOrigins` and `composedUnderAncestorOrigins` in the second registration argument for `latest` and directly on the tool for `chrome-latest`. Discovery checks `fromOrigins` on `ToolSource`. Only `composedUnderAncestorOrigins` accepts the singleton `['*']`. Earlier targets use `exposedTo` and `fromOrigins`. Known primitive lists except undefined and plain object literals with no possible iterator are invalid. Static array members must be parseable absolute URLs after Web IDL string conversion, so primitive entries such as `null`, `undefined`, booleans and numbers are also reported. Array holes are read as `undefined`. Object entries and other iterable objects are left unknown because their conversion can execute user code. Dynamic entries do not prevent checking known siblings. Trustworthiness is not checked, so localhost and loopback HTTP origins are not rejected.

## Incorrect

```js
window.toolManager.registerTool(tool, { exposedToOrigins: ['*', '/agent'] })
```

## Correct

```js
window.toolManager.registerTool(tool, {
  exposedToOrigins: ['https://agent.example', 'http://localhost:3000'],
})
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/valid-origin-list': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
