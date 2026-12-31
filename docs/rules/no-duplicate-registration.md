---
rule: no-duplicate-registration
---

# no-duplicate-registration

Report repeated registrations of the same tool name in one block.

<RuleMeta />

The rule compares direct `registerTool()` statements, including awaited calls, in one program, block or class static block. It reports the later call and gives the first call's line number. Names must be valid static strings and match exactly. The receiver is `window.toolManager` on the December 18 draft and all `ToolSource` targets and `document.modelContext` on earlier targets.

A registration with a possible cancellation signal may end before the next call. The rule only records a name when the earlier call definitely omits the signal. It skips conditional expressions, optional calls, unknown names, unbound methods and definition wrappers. Each block has separate state. The rule checks repeated attempts without predicting whether a registration succeeds.

On `latest` and `chrome-latest`, only a signal on the tool definition can cancel registration. The rule ignores the second argument.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({ name: 'search', execute: searchProducts })
window.toolManager.registerTool({ name: 'search', execute: searchOrders })
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name: 'searchProducts',
  execute: searchProducts,
})
window.toolManager.registerTool({ name: 'searchOrders', execute: searchOrders })
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-duplicate-registration": "warn"
  }
}
```

This rule has no options.

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
