# Register and discover tools

On `latest` and `chrome-latest`, registration and readiness use `window.toolManager`. Discover tools with `new ToolSource(window).tools` and call `execute()` on a returned handle.

```js
const controller = new AbortController()
await window.toolManager.registerTool({
  name: 'catalog.search',
  signal: controller.signal,
  naturalLanguageProperties: {
    description: 'Search products by keyword',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Search keywords' } },
    },
    outputSchema: { type: 'array' },
  },
  execute: searchProducts,
})

const source = new ToolSource(window)
source.onchange = async () => {
  const tool = source.tools.find(item => item.name === 'catalog.search')
  if (tool) {
    await tool.execute({ query: 'keyboard' })
  }
}
```

Omit `naturalLanguageProperties` for tools intended only for other documents. When present, the dictionary requires `description`, `inputSchema` and `outputSchema`. To require browser agent access in selected files, enable [require-natural-language-properties](../rules/require-natural-language-properties.md). Both presets leave this policy off.

For both aliases, put `signal`, `exposedToOrigins` and `composedUnderAncestorOrigins` directly on the tool. To keep a separate registration options argument, pin [`draft-2026-12-24`](../targets.md#draft-2026-12-29).

To keep the December 18 discovery API, use `createConfig({ target: 'draft-2026-12-18' })`. Projects migrating gradually can use separate targets for different file globs. See the [migration guide](../targets.md#draft-2026-12-24).

## Read the current list

Discovery is asynchronous. Read `source.tools` inside the change handler so each lookup uses the current list. A list captured before the event may still be empty. See [no-immediate-tool-access](../rules/no-immediate-tool-access.md) and [no-stale-tool-list](../rules/no-stale-tool-list.md).

## Check execution data

December targets check that `inputSchema` and `outputSchema` serialize to a JSON object or array. All `ToolSource` targets use structured clone for execution inputs and results when registration omits `naturalLanguageProperties`. The plugin inspects simple root `toJSON` returns without executing user code. See the [December migration notes](../targets.md#migrating-to-the-december-targets).
