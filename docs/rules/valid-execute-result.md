---
rule: valid-execute-result
---

# valid-execute-result

Check serialization of execute results.

<RuleMeta />

On both December 24 targets, metadata selects JSON. `BigInt` fails even inside a JSON object. An `undefined` return becomes `null`. Without metadata, structured cloning accepts `BigInt` but rejects functions and symbols even in nested values. The rule examines concise arrows and final returns following local constants. It recognizes a direct self-reference assigned to a fresh empty object immediately before return. JSON rejects that cycle and structured cloning preserves it. Dynamic serializers and complex control flow are skipped.

::: incorrect

## Incorrect

```js
window.toolManager.registerTool({
  name: 'search',
  naturalLanguageProperties: {
    description: 'Search',
    inputSchema: {},
    outputSchema: {},
  },
  execute: async () => ({ total: 100n }),
})
```

:::

::: correct

## Correct

```js
window.toolManager.registerTool({
  name: 'search',
  naturalLanguageProperties: {
    description: 'Search',
    inputSchema: {},
    outputSchema: {},
  },
  execute: async () => ({ total: '100' }),
})
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/valid-execute-result": "error"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
