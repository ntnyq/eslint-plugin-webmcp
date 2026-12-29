# valid-abort-signal

Reject values that are definitely not AbortSignals.

Recommended: **error**. Strict: **error**. No automatic fix.

Checks the signal option on `new ToolSource(window, options)`, `registerTool()`, `Tool.execute()` and historical `executeTool()` calls. Rejects known primitives except undefined, object/array/function literals, and the unshadowed AbortController constructor. Unknown factories, custom instances and controller.signal are skipped. It does not use realm-dependent instanceof checks.

On `chrome-latest`, pass `signal` directly on the tool definition. The draft examples below use the second argument.

## Incorrect

```js
window.toolManager.registerTool(tool, { signal: new AbortController() })
```

## Correct

```js
window.toolManager.registerTool(tool, { signal: controller.signal })
```

Examples focus on this rule; other enabled rules can require additional tool fields.

## Configuration

```js
'webmcp/valid-abort-signal': 'warn'
```

This rule has no options.

See [shared analysis boundaries](../analysis.md) and [fixed upstream sources](../targets.md).
