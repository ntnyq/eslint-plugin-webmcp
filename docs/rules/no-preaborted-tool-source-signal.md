---
rule: no-preaborted-tool-source-signal
---

# no-preaborted-tool-source-signal

Start discovery with a live signal.

<RuleMeta />

A signal aborted before construction prevents discovery. The rule checks AbortSignal.abort() and unconditional abort calls on a local controller before construction.

::: incorrect

## Incorrect

```js
new ToolSource(window, { signal: AbortSignal.abort() })
```

:::

::: correct

## Correct

```js
const controller = new AbortController()
new ToolSource(window, { signal: controller.signal })
controller.abort()
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-preaborted-tool-source-signal": "error"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
