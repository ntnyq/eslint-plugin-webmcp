# no-unbound-api-call

Keep the native WebMCP receiver when calling its methods.

Recommended: **error**. Strict: **error**. No automatic fix.

Identifies extracted native methods, including destructuring and sequence expressions. Explicit bind/call/apply forms are skipped; they do not trigger unbound diagnostics.

The rule also checks extracted `addEventListener`, `removeEventListener` and `dispatchEvent` methods on `ToolSource` and on historical event receivers supported by the selected target.

The rule checks `waitForToolsUntil()` for the late November and December targets.

## Incorrect

```js
const { waitForToolsUntil } = window.toolManager
waitForToolsUntil(pendingRegistration)
```

## Correct

```js
window.toolManager.waitForToolsUntil(pendingRegistration)
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/no-unbound-api-call': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
