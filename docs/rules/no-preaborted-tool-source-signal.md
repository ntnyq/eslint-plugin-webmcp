# no-preaborted-tool-source-signal

Start discovery with a live signal.

Recommended: **error**. Strict: **error**. No automatic fix.

A signal aborted before construction prevents discovery. The rule checks AbortSignal.abort() and unconditional abort calls on a local controller before construction.

## Incorrect

```js
new ToolSource(window, { signal: AbortSignal.abort() })
```

## Correct

```js
const controller = new AbortController()
new ToolSource(window, { signal: controller.signal })
controller.abort()
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
