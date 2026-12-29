---
rule: prefer-tool-source-signal
---

# prefer-tool-source-signal

Provide a discovery cancellation signal.

<RuleMeta />

Opt in for subscriptions whose lifetime is shorter than the page. Abort the controller on disposal. Unknown options and spreads are skipped.

::: incorrect

## Incorrect

```js
new ToolSource(window)
```

:::

::: correct

## Correct

```js
const controller = new AbortController()
new ToolSource(window, { signal: controller.signal })
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/prefer-tool-source-signal": "warn"
  }
}
```

See [analysis boundaries](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
