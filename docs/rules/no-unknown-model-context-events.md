# no-unknown-model-context-events

Catch unrecognized native WebMCP event names.

Recommended: **—**. Strict: **warn**. No automatic fix.

Checks static event names in native addEventListener/removeEventListener calls. September targets declare only toolchange. The default target declares `toolchange` on `document.modelContext` and `toolactivated` and `toolcancel` on `window.toolManager`. October through December 13 targets declare all three on `document.modelContext`. EventTarget custom events are legal; list intentional names in allowEvents. Other EventTargets and event-handler property assignments are excluded.

## Incorrect

```js
document.modelContext.addEventListener('toolactivated', refresh)
```

## Correct

```js
window.toolManager.addEventListener('toolactivated', refresh)
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/no-unknown-model-context-events': [
  "warn",
  {
    "allowEvents": []
  }
]
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
