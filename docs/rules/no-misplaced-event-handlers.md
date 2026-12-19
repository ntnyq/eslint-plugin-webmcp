# no-misplaced-event-handlers

Assign WebMCP event handlers to the receiver that declares them.

Recommended: **—**. Strict: **warn**. No automatic fix.

The rule checks writes to known handler properties on `document.modelContext`, supported `window.toolManager` receivers and the globals `window`, `globalThis` and `document`. It skips reads, dynamic keys, unrelated objects and events absent from the target.

| Handler                           | September targets       | October through December 13 | December 18 draft       |
| --------------------------------- | ----------------------- | --------------------------- | ----------------------- |
| `ontoolchange`                    | `document.modelContext` | `document.modelContext`     | `document.modelContext` |
| `ontoolactivated`, `ontoolcancel` | Skipped                 | `document.modelContext`     | `window.toolManager`    |

Use [no-unknown-model-context-events](no-unknown-model-context-events.md) to check `addEventListener()` and `removeEventListener()` calls.

## Incorrect

```js
document.modelContext.ontoolactivated = onStart
window.ontoolcancel = onCancel
window.toolManager.ontoolchange = refresh
```

## Correct

```js
window.toolManager.ontoolactivated = onStart
window.toolManager.ontoolcancel = onCancel
document.modelContext.ontoolchange = refresh
```

## Configuration

```js
'webmcp/no-misplaced-event-handlers': 'warn'
```

This rule has no options.

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
