# prefer-tool-source-signal

Provide a discovery cancellation signal.

Recommended: **—**. Strict: **—**. No automatic fix.

Opt in for subscriptions whose lifetime is shorter than the page. Abort the controller on disposal. Unknown options and spreads are skipped.

## Incorrect

```js
new ToolSource(window)
```

## Correct

```js
const controller = new AbortController()
new ToolSource(window, { signal: controller.signal })
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).
