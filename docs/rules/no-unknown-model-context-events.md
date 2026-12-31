---
rule: no-unknown-model-context-events
---

# no-unknown-model-context-events

Catch unrecognized native WebMCP event names.

<RuleMeta />

Checks static event names in native addEventListener/removeEventListener calls. September targets declare only toolchange. On all `ToolSource` targets, [no-unsupported-api](no-unsupported-api.md) handles listeners on removed event targets. The default uses `change` on `ToolSource`. The December 18 draft declares `toolchange` on `document.modelContext` and `toolactivated` and `toolcancel` on `window.toolManager`. October through December 13 targets declare all three on `document.modelContext`. EventTarget custom events are legal; list intentional names in allowEvents. Other EventTargets and event-handler property assignments are excluded.

::: incorrect

## Incorrect

```js
new ToolSource(window).addEventListener('toolchange', refresh)
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.addEventListener('change', refresh)
```

:::

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```json
{
  "rules": {
    "webmcp/no-unknown-model-context-events": [
      "warn",
      {
        "allowEvents": []
      }
    ]
  }
}
```

The values above are defaults. Object options can be overridden individually; unknown option keys are rejected.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).

## Resources

<RuleSources />
