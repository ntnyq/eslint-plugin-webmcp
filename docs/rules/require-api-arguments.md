# require-api-arguments

Require mandatory WebMCP call arguments.

Recommended: **error**. Strict: **error**. No automatic fix.

`registerTool()` and historical `executeTool()` calls require a tool argument. Both arguments to `tool.execute()` are optional. Only `chrome-2026-09-01` also requires the second `executeTool()` input argument. [valid-tool-source](valid-tool-source.md) checks the source window argument. Historical `getTools()` has no required arguments. Spreads with unknown arity are skipped and extra arguments are not rejected.

On the late November and December targets, `waitForToolsUntil()` requires an argument. The rule checks whether the argument was supplied. Web IDL converts supplied values, including thenables, to promises.

## Incorrect

```js
window.toolManager.waitForToolsUntil()
```

## Correct

```js
window.toolManager.waitForToolsUntil(pendingRegistration)
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/require-api-arguments': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
