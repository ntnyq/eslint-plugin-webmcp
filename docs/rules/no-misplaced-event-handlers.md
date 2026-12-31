---
rule: no-misplaced-event-handlers
---

# no-misplaced-event-handlers

Assign WebMCP event handlers to the receiver that declares them.

<RuleMeta />

The rule checks writes to known handler properties on `document.modelContext`, supported `window.toolManager` receivers and the globals `window`, `globalThis` and `document`. On all `ToolSource` targets, use `onchange` on a `ToolSource` instance. The rule reports removed handlers from the following earlier targets.

| Handler                           | September targets       | October through December 13 | December 18 draft       |
| --------------------------------- | ----------------------- | --------------------------- | ----------------------- |
| `ontoolchange`                    | `document.modelContext` | `document.modelContext`     | `document.modelContext` |
| `ontoolactivated`, `ontoolcancel` | Skipped                 | `document.modelContext`     | `window.toolManager`    |

Use [no-unknown-model-context-events](no-unknown-model-context-events.md) to check `addEventListener()` and `removeEventListener()` calls.

::: incorrect

## Incorrect

```js
document.modelContext.ontoolactivated = onStart
window.ontoolcancel = onCancel
window.toolManager.ontoolchange = refresh
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = refresh
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-misplaced-event-handlers": "warn"
  }
}
```

This rule has no options.

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
