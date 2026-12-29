---
rule: no-mutating-discovered-tool
---

# no-mutating-discovered-tool

Keep the read-only attributes of discovered native tools intact.

<RuleMeta />

The rule checks assignments, updates, deletions, destructuring targets and loop targets on handles traced to `ToolSource.tools` or an awaited `document.modelContext.getTools()` call. [no-mutating-tool-source](no-mutating-tool-source.md) checks writes to `ToolSource.tools` and `ToolSource.source`. On handles it covers `name`, `title`, `description`, `origin`, `inputSchema`, `outputSchema` and `annotations`. The registering window is exposed as `window` on `chrome-2026-11-07` and `source` on later native targets.

Targets returning `RegisteredTool` dictionaries are skipped. The check is shallow. Nested schema changes, local copies, methods, custom properties and unresolved handles are outside its scope.

::: incorrect

## Incorrect

```js
const source = new ToolSource(window)
source.onchange = () => {
  const [tool] = source.tools
  if (tool) tool.title = 'Search products'
}
```

:::

::: correct

## Correct

```js
const source = new ToolSource(window)
source.onchange = () => {
  const [tool] = source.tools
  if (tool) {
    const label = tool.title || 'Search products'
    renderTool(label, tool)
  }
}
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-mutating-discovered-tool": "error"
  }
}
```

This rule has no options.

See [handle recognition](../analysis.md#consumer-tool-arguments) and [API targets](../targets.md).

## Resources

<RuleSources />
