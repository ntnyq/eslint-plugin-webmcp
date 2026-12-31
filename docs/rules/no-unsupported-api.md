---
rule: no-unsupported-api
---

# no-unsupported-api

Report legacy WebMCP entry points and removed methods.

<RuleMeta />

The default target requires `window.toolManager` for registration and readiness, `ToolSource.tools` for discovery and `tool.execute()` for execution. The December 18 draft uses `document.modelContext.getTools()` for discovery. Earlier targets use `document.modelContext` for all supported methods. Calls to provideContext, clearContext and unregisterTool are migration errors. This rule does not rewrite an API migration.

All `ToolSource` targets report reads of `document.modelContext`, including member references such as `const get = document.modelContext.getTools`. Recognized calls receive a more specific migration diagnostic.

The December 24 draft removes the ModelContext, ToolActivatedEvent and ToolCancelEvent interfaces. It also removes EventTarget from ToolManager. Both presets flag listener and dispatch calls on the old receivers even when the event name is dynamic. Observe change events on a ToolSource instance.

For the late November and December targets, using `navigator.modelContext.waitForToolsUntil()` also triggers the legacy-receiver diagnostic.

::: incorrect

## Incorrect

```js
document.modelContext.registerTool(tool)
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({ name, execute, signal: controller.signal })
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-unsupported-api": "warn"
  }
}
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
