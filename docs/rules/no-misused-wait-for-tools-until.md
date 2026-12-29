---
rule: no-misused-wait-for-tools-until
---

# no-misused-wait-for-tools-until

Wait for the promise supplied to waitForToolsUntil().

<RuleMeta />

The method registers a readiness dependency and returns `undefined`. Awaiting its result does not wait for the dependency. Calling `.then()`, `.catch()` or `.finally()` on the result also misuses it.

The rule checks direct uses on supported receivers, including historical `document.modelContext` targets. It skips stored results and arbitrary method calls. [require-api-arguments](require-api-arguments.md) checks for a missing promise.

::: incorrect

## Incorrect

```js
await window.toolManager.waitForToolsUntil(registerTools())
startApplication()
```

:::

::: correct

## Correct

```js
const pending = registerTools()
window.toolManager.waitForToolsUntil(pending)
await pending
startApplication()
```

:::

## Configuration

```json
{
  "rules": {
    "webmcp/no-misused-wait-for-tools-until": "warn"
  }
}
```

This rule has no options.

See [static analysis](../analysis.md) and [API targets](../targets.md).

## Resources

<RuleSources />
