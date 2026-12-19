# no-mutating-discovered-tool

Keep the read-only attributes of discovered native tools intact.

Recommended: **error**. Strict: **error**. No automatic fix.

The rule checks assignments, updates, deletions, destructuring targets and loop targets on handles traced to an awaited `document.modelContext.getTools()` call. It covers `name`, `title`, `description`, `origin`, `inputSchema`, `outputSchema` and `annotations`. The registering window is exposed as `window` on `chrome-2026-11-07` and `source` on later native targets.

Targets returning `RegisteredTool` dictionaries are skipped. The check is shallow. Nested schema changes, local copies, methods, custom properties and unresolved handles are outside its scope.

## Incorrect

```js
const [tool] = await document.modelContext.getTools()
if (tool) tool.title = 'Search products'
```

## Correct

```js
const [tool] = await document.modelContext.getTools()
if (tool) {
  const label = tool.title || 'Search products'
  renderTool(label, tool)
}
```

## Configuration

```js
'webmcp/no-mutating-discovered-tool': 'error'
```

This rule has no options.

See [handle recognition](../analysis.md#consumer-tool-arguments) and [API targets](../targets.md).
