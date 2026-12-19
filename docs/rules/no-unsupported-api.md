# no-unsupported-api

Report legacy WebMCP entry points and removed methods.

Recommended: **error**. Strict: **error**. No automatic fix.

The default target requires `window.toolManager` for registration and readiness, `document.modelContext` for discovery and `tool.execute()` for execution. Earlier targets use `document.modelContext` for all supported methods. Calls to provideContext, clearContext and unregisterTool are migration errors. This rule does not rewrite an API migration.

For the late November and December targets, using `navigator.modelContext.waitForToolsUntil()` also triggers the legacy-receiver diagnostic.

## Incorrect

```js
document.modelContext.registerTool(tool)
```

## Correct

```js
window.toolManager.registerTool(tool, { signal: controller.signal })
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/no-unsupported-api': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
